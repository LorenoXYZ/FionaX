import { isPublicAccountId } from "./addresses";
import { parseAssetIdentity } from "./assets";
import { parseStartingBalance } from "./stroops";
import {
  FundingLineageFailure,
  type CreationRecord,
  type ExcludedRecord,
  type FieldIssue,
  type StellarNetworkName
} from "../types";

const HASH_PATTERN = /^[0-9a-fA-F]{64}$/;
const ID_PATTERN = /^\d{1,39}$/;
const TIME_PATTERN = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,7})?Z$/;

export interface ParsedRecords {
  records: CreationRecord[];
  exclusions: ExcludedRecord[];
}

function issue(row: number, field: string, message: string): FieldIssue {
  return { row, field, message };
}

function readId(value: unknown, row: number, field: string): string {
  if (typeof value === "number") {
    if (!Number.isSafeInteger(value) || value < 0) {
      throw new FundingLineageFailure("malformed_data", "Operation identifiers must stay exact.", [
        issue(row, field, "Supply the identifier as a digit string so large integers are not rounded.")
      ]);
    }
    return String(value);
  }
  if (typeof value !== "string" || !ID_PATTERN.test(value)) {
    throw new FundingLineageFailure("malformed_data", "Operation identifier is missing or invalid.", [
      issue(row, field, "Use the Horizon digit string for this field.")
    ]);
  }
  return value;
}

function readAccount(value: unknown, row: number, field: string): string {
  if (typeof value !== "string" || !isPublicAccountId(value)) {
    throw new FundingLineageFailure("invalid_input", "A create_account row has an invalid public account.", [
      issue(row, field, "Use a checksum-valid G address.")
    ]);
  }
  return value;
}

function collectFailure(
  error: unknown,
  issues: FieldIssue[],
  setCode: (code: FundingLineageFailure["code"]) => void
): void {
  if (error instanceof FundingLineageFailure) {
    setCode(error.code);
    issues.push(...(error.issues.length ? error.issues : [{ field: "operations", message: error.message }]));
    return;
  }
  issues.push({ field: "operations", message: "A create_account row could not be read." });
}

/**
 * Parse Horizon-shaped create_account rows.
 * Unsuccessful rows are excluded. Missing success flags become incomplete exclusions.
 */
export function parseCreateAccountRecords(rows: unknown[], network: StellarNetworkName): ParsedRecords {
  const records: CreationRecord[] = [];
  const exclusions: ExcludedRecord[] = [];
  const issues: FieldIssue[] = [];
  let failureCode: FundingLineageFailure["code"] = "malformed_data";

  rows.forEach((raw, offset) => {
    const row = offset + 1;
    try {
      if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
        throw new FundingLineageFailure("malformed_data", "Each operation must be an object.", [
          issue(row, "operation", "Row is not a Horizon operation object.")
        ]);
      }
      const item = raw as Record<string, unknown>;
      if (item.type !== undefined && item.type !== "create_account") {
        throw new FundingLineageFailure("unsupported_variant", "Only create_account operations are supported.", [
          issue(row, "type", "Replace this row with a create_account operation.")
        ]);
      }
      if (item.type_i !== undefined && item.type_i !== 0 && item.type_i !== "0") {
        throw new FundingLineageFailure("unsupported_variant", "Only create_account type 0 is supported.", [
          issue(row, "type_i", "create_account operations use type_i 0.")
        ]);
      }
      if (item.type === undefined && item.type_i === undefined) {
        throw new FundingLineageFailure("malformed_data", "Operation type is missing.", [
          issue(row, "type", "Set type to create_account.")
        ]);
      }

      const operationId = readId(item.id ?? item.paging_token, row, item.id === undefined ? "paging_token" : "id");
      const pagingToken = item.paging_token === undefined ? operationId : readId(item.paging_token, row, "paging_token");
      if (typeof item.transaction_hash !== "string" || !HASH_PATTERN.test(item.transaction_hash)) {
        throw new FundingLineageFailure("malformed_data", "Transaction hash is missing or invalid.", [
          issue(row, "transaction_hash", "Use the 64-character hexadecimal transaction hash.")
        ]);
      }
      if (typeof item.created_at !== "string" || !TIME_PATTERN.test(item.created_at) || Number.isNaN(Date.parse(item.created_at))) {
        throw new FundingLineageFailure("malformed_data", "created_at must be a UTC timestamp.", [
          issue(row, "created_at", "Use an ISO-8601 UTC timestamp such as 2024-01-02T03:04:05Z.")
        ]);
      }

      const funder = readAccount(item.funder ?? item.source_account, row, item.funder === undefined ? "source_account" : "funder");
      if (item.funder !== undefined && item.source_account !== undefined && item.funder !== item.source_account) {
        throw new FundingLineageFailure("invalid_input", "funder and source_account must identify the same account.", [
          issue(row, "funder", "Horizon create_account rows use the same account for funder and source_account.")
        ]);
      }
      const account = readAccount(item.account, row, "account");
      if (account === funder) {
        throw new FundingLineageFailure("invalid_input", "An account cannot fund its own creation.", [
          issue(row, "account", "created account and funder must be different.")
        ]);
      }

      const stroops = parseStartingBalance(item.starting_balance, row);
      const asset = parseAssetIdentity(item, row);
      const successful = item.transaction_successful;

      if (successful === false) {
        exclusions.push({
          row,
          reason: "Transaction was not successful, so the creation is excluded from the graph.",
          operationId,
          transactionHash: item.transaction_hash.toLowerCase()
        });
        return;
      }
      if (successful !== true) {
        exclusions.push({
          row,
          reason: "transaction_successful is missing, so this row is incomplete evidence and is not graphed.",
          operationId,
          transactionHash: item.transaction_hash.toLowerCase()
        });
        return;
      }

      records.push({
        row,
        operationId,
        pagingToken,
        transactionHash: item.transaction_hash.toLowerCase(),
        createdAt: item.created_at,
        createdAtMs: Date.parse(item.created_at),
        funder,
        account,
        startingBalanceStroops: stroops.toString(),
        successful: true,
        asset,
        network
      });
    } catch (error) {
      collectFailure(error, issues, (code) => {
        failureCode = code;
      });
    }
  });

  if (issues.length > 0) {
    throw new FundingLineageFailure(failureCode, "One or more create_account rows need a fix.", issues);
  }

  return { records, exclusions };
}
