import { JournalFailure } from "@/app/tools/issuer-journal/lib/issuerJournal.errors";
import { isPublicAccount, parseRowAsset } from "@/app/tools/issuer-journal/lib/asset-identity";
import { parseAmount } from "@/app/tools/issuer-journal/lib/stroop-amount";
import type { ParsedPayment, SelectedAsset } from "@/app/tools/issuer-journal/types";

const PAYMENT_TYPES = new Set(["payment", "path_payment", "path_payment_strict_send", "path_payment_strict_receive"]);
const ID_PATTERN = /^\d{1,19}(?:-\d{1,10})?$/;

export type PaymentParse =
  | { status: "parsed"; payment: ParsedPayment }
  | { status: "incomplete"; id?: string; field: string; reason: string }
  | { status: "malformed"; id?: string; field: string; reason: string }
  | { status: "unsupported"; id?: string; reason: string };

function optionalId(row: Record<string, unknown>): string | undefined {
  if (typeof row.id === "string" && row.id) return row.id;
  if (typeof row.paging_token === "string" && row.paging_token) return row.paging_token;
  if (typeof row.id === "number" && Number.isSafeInteger(row.id) && row.id >= 0) return String(row.id);
  return undefined;
}

function parseId(row: Record<string, unknown>, index: number): string {
  const id = optionalId(row);
  if (!id || !ID_PATTERN.test(id)) {
    throw new JournalFailure("malformed_data", `Row ${index + 1} needs a Horizon operation id or paging token.`, [
      { field: "id", row: index, message: "Use a numeric Horizon id or paging token string." }
    ]);
  }
  return id;
}

function destinationFields(row: Record<string, unknown>, type: string): Record<string, unknown> {
  if (type === "payment") return row;
  return {
    ...row,
    asset_type: row.asset_type ?? row.destination_asset_type,
    asset_code: row.asset_code ?? row.destination_asset_code,
    asset_issuer: row.asset_issuer ?? row.destination_asset_issuer,
    amount: row.amount ?? row.destination_amount
  };
}

/** Parse one Horizon payment-like row without classifying it. */
export function parsePaymentOperation(raw: unknown, index: number): PaymentParse {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return { status: "malformed", field: "operations", reason: "Each payment row must be a JSON object." };
  }
  const row = raw as Record<string, unknown>;
  const id = optionalId(row);
  const type = row.type;
  if (type === undefined || type === null || type === "") {
    return { status: "incomplete", id, field: "type", reason: "Operation type is missing." };
  }
  if (typeof type !== "string") {
    return { status: "malformed", id, field: "type", reason: "Operation type must be a string." };
  }
  if (!PAYMENT_TYPES.has(type)) {
    return { status: "unsupported", id, reason: `Operation type ${type} is not a Horizon payment.` };
  }

  try {
    const paymentId = parseId(row, index);
    const fields = destinationFields(row, type);
    if (fields.from === undefined || fields.from === null || fields.from === "") {
      return { status: "incomplete", id: paymentId, field: "from", reason: "Sender account is missing." };
    }
    if (fields.to === undefined || fields.to === null || fields.to === "") {
      return { status: "incomplete", id: paymentId, field: "to", reason: "Destination account is missing." };
    }
    if (!isPublicAccount(fields.from)) {
      return { status: "malformed", id: paymentId, field: "from", reason: "Sender must be a public G… account ID." };
    }
    if (!isPublicAccount(fields.to)) {
      return { status: "malformed", id: paymentId, field: "to", reason: "Destination must be a public G… account ID." };
    }
    if (fields.amount === undefined || fields.amount === null || fields.amount === "") {
      return { status: "incomplete", id: paymentId, field: "amount", reason: "Amount is missing." };
    }
    if (fields.asset_type === undefined || fields.asset_type === null || fields.asset_type === "") {
      return { status: "incomplete", id: paymentId, field: "asset_type", reason: "Asset type is missing." };
    }
    if (fields.asset_type !== "native" && (fields.asset_code === undefined || fields.asset_code === null || fields.asset_code === "")) {
      return { status: "incomplete", id: paymentId, field: "asset_code", reason: "Issued asset code is missing." };
    }
    if (fields.asset_type !== "native" && (fields.asset_issuer === undefined || fields.asset_issuer === null || fields.asset_issuer === "")) {
      return { status: "incomplete", id: paymentId, field: "asset_issuer", reason: "Issued asset issuer is missing." };
    }
    const asset = parseRowAsset(fields);
    if (!asset) {
      return { status: "incomplete", id: paymentId, field: "asset_type", reason: "Asset identity is incomplete." };
    }
    if (row.transaction_successful === undefined || row.transaction_successful === null) {
      return { status: "incomplete", id: paymentId, field: "transaction_successful", reason: "Success flag is missing, so this payment cannot be counted." };
    }
    if (typeof row.transaction_successful !== "boolean") {
      return { status: "malformed", id: paymentId, field: "transaction_successful", reason: "transaction_successful must be true or false." };
    }
    const successful = row.transaction_successful;
    const createdAt = typeof row.created_at === "string" ? row.created_at : undefined;
    return {
      status: "parsed",
      payment: {
        index,
        id: paymentId,
        type,
        from: fields.from,
        to: fields.to,
        amountStroops: parseAmount(fields.amount, "amount"),
        asset,
        successful,
        createdAt
      }
    };
  } catch (error) {
    if (error instanceof JournalFailure) {
      const field = error.fields[0];
      return { status: "malformed", id, field: field?.field ?? "operations", reason: field?.message ?? error.message };
    }
    return { status: "malformed", id, field: "operations", reason: "Unable to parse this payment row." };
  }
}

export function isIssuedAsset(asset: ParsedPayment["asset"]): asset is SelectedAsset {
  return asset.type === "credit_alphanum4" || asset.type === "credit_alphanum12";
}
