import { StrKey } from "@stellar/stellar-sdk";
import { amountToStroops } from "./amount";
import { readAssetIdentity } from "./asset-identity";
import { MAX_FIELD_CHARS } from "./limits";
import { issue } from "./paymentCalendar.errors";
import { readRecipientIdentity } from "./recipient-identity";
import { parseUtcMs, formatUtc } from "./utc-time";
import type { Exclusion, FieldIssue, NormalizedPayment } from "../types";

const PAYMENT_TYPES = new Set(["payment", "path_payment_strict_receive", "path_payment_strict_send"]);

function asRecord(value: unknown): Record<string, unknown> | null {
  return value !== null && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

function exactId(value: unknown, field: string, row: number): { value: string } | { issue: FieldIssue } {
  if (typeof value === "string" && value.length > 0 && value.length <= MAX_FIELD_CHARS) {
    return { value };
  }
  if (typeof value === "number") {
    if (!Number.isSafeInteger(value)) {
      return {
        issue: issue(
          "malformed_record",
          `${field} is a JSON number larger than 2^53-1. Quote paging tokens and operation ids.`,
          row,
          field
        )
      };
    }
    return { value: String(value) };
  }
  return { issue: issue("incomplete_field", `${field} is missing.`, row, field) };
}

export interface NormalizeOutcome {
  payment?: NormalizedPayment;
  exclusion?: Exclusion;
  issues: FieldIssue[];
}

/** Normalize one Horizon operation row or explain why it is excluded. */
export function normalizePaymentRecord(raw: unknown, row: number): NormalizeOutcome {
  const record = asRecord(raw);
  if (!record) {
    return {
      issues: [issue("malformed_record", "Row is not an object.", row)],
      exclusion: { row, reason: "Row is not an object." }
    };
  }

  const issues: FieldIssue[] = [];
  const type = record.type;
  if (typeof type !== "string") {
    return {
      issues: [issue("malformed_record", "type is missing.", row, "type")],
      exclusion: { row, reason: "type is missing." }
    };
  }
  if (!PAYMENT_TYPES.has(type)) {
    return {
      issues: [],
      exclusion: { row, id: typeof record.id === "string" ? record.id : undefined, reason: `Operation type ${type} is not a payment.` }
    };
  }

  if (record.transaction_successful === false) {
    return {
      issues: [],
      exclusion: {
        row,
        id: typeof record.id === "string" ? record.id : undefined,
        reason: "Transaction was not successful."
      }
    };
  }
  if (record.transaction_successful !== true) {
    issues.push(issue("incomplete_field", "transaction_successful is missing; success cannot be confirmed.", row, "transaction_successful"));
  }

  const idRead = exactId(record.id, "id", row);
  const pagingRead = exactId(record.paging_token ?? record.id, "paging_token", row);
  if ("issue" in idRead) issues.push(idRead.issue);
  if ("issue" in pagingRead) issues.push(pagingRead.issue);

  const createdMs = parseUtcMs(record.created_at);
  if (createdMs === null) {
    issues.push(issue("malformed_record", "created_at must be an ISO-8601 timestamp with a UTC offset or Z.", row, "created_at"));
  }

  const amount = amountToStroops(record.amount);
  if (amount === null) {
    issues.push(issue("malformed_record", "amount must be an exact decimal string with at most 7 places.", row, "amount"));
  }

  const from = record.from;
  if (typeof from !== "string" || !StrKey.isValidEd25519PublicKey(from)) {
    issues.push(issue("malformed_record", "from is missing or not a public G… account.", row, "from"));
  }

  const recipient = readRecipientIdentity(record);
  if ("error" in recipient) {
    issues.push(issue("malformed_record", recipient.error, row, recipient.field));
  }

  const asset = readAssetIdentity(record);
  if ("error" in asset) {
    issues.push(issue("malformed_record", asset.error, row, asset.field));
  }

  const hash = record.transaction_hash;
  if (typeof hash !== "string" || !/^[0-9a-fA-F]{64}$/.test(hash)) {
    issues.push(issue("incomplete_field", "transaction_hash is missing or not 64 hex characters.", row, "transaction_hash"));
  }

  const blocking = issues.filter((item) => item.code === "malformed_record" || item.field === "id" || item.field === "transaction_successful");
  if (blocking.length > 0 || createdMs === null || amount === null || "error" in recipient || "error" in asset || typeof from !== "string") {
    return {
      issues,
      exclusion: {
        row,
        id: "value" in idRead ? idRead.value : undefined,
        reason: issues[0]?.message ?? "Row could not be normalized."
      }
    };
  }

  const payment: NormalizedPayment = {
    row,
    id: "value" in idRead ? idRead.value : "",
    pagingToken: "value" in pagingRead ? pagingRead.value : "",
    createdAt: formatUtc(createdMs),
    createdAtMs: createdMs,
    from,
    to: recipient.recipientBase,
    toMuxed: typeof record.to_muxed === "string" ? record.to_muxed : undefined,
    toMuxedId: recipient.muxedId,
    amount: typeof record.amount === "string" ? record.amount : "",
    amountStroops: amount,
    assetType: asset.assetType,
    assetCode: asset.assetCode,
    assetIssuer: asset.assetIssuer,
    transactionHash: typeof hash === "string" ? hash : "",
    operationType: type
  };

  return { payment, issues };
}
