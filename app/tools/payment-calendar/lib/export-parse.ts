import { MAX_RECORDS } from "./limits";
import { hasNextPage, readNetworkIdentity } from "./network-identity";
import { CalendarFailure, issue } from "./paymentCalendar.errors";
import { parseUtcMs } from "./utc-time";
import type { FieldIssue, ParsedExport } from "../types";
import { StrKey } from "@stellar/stellar-sdk";

function asRecord(value: unknown): Record<string, unknown> | null {
  return value !== null && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

function readRecords(document: unknown): { records: unknown[]; envelope: Record<string, unknown> } {
  if (Array.isArray(document)) {
    return { records: document, envelope: {} };
  }
  const envelope = asRecord(document);
  if (!envelope) {
    throw new CalendarFailure("invalid_input", "Export must be a JSON object or array.", [
      issue("invalid_input", "Root value is not an object or array.", undefined, "export")
    ]);
  }
  if (Array.isArray(envelope.records)) {
    return { records: envelope.records, envelope };
  }
  const embedded = asRecord(envelope._embedded);
  if (embedded && Array.isArray(embedded.records)) {
    return { records: embedded.records, envelope };
  }
  throw new CalendarFailure("invalid_input", "Export is missing a records array.", [
    issue("invalid_input", "Provide records, _embedded.records, or a JSON array of payments.", undefined, "_embedded.records")
  ]);
}

/** Read network, completeness, and the raw record list from a parsed export. */
export function parseHorizonExport(document: unknown): ParsedExport {
  const { records, envelope } = readRecords(document);
  if (records.length > MAX_RECORDS) {
    throw new CalendarFailure("too_large", `Export has ${records.length} records; the limit is ${MAX_RECORDS}.`, [
      issue("too_large", `Record count exceeds ${MAX_RECORDS}.`, undefined, "records")
    ]);
  }

  const issues: FieldIssue[] = [];
  const identity = readNetworkIdentity(envelope);
  if (identity.conflict) {
    issues.push(issue("incomplete_field", "Network fields disagree. Network identity is incomplete.", undefined, "network"));
  }

  let sourceAccount: string | undefined;
  if (typeof envelope.source_account === "string") {
    if (StrKey.isValidEd25519PublicKey(envelope.source_account)) {
      sourceAccount = envelope.source_account;
    } else {
      issues.push(issue("incomplete_field", "source_account is not a public G… account.", undefined, "source_account"));
    }
  }

  let asOf: string | undefined;
  if (envelope.as_of !== undefined) {
    if (typeof envelope.as_of === "string" && parseUtcMs(envelope.as_of) !== null) {
      asOf = envelope.as_of;
    } else {
      issues.push(issue("incomplete_field", "as_of is not an ISO-8601 UTC timestamp.", undefined, "as_of"));
    }
  }

  return {
    network: identity.conflict ? "unknown" : identity.network,
    sourceAccount,
    asOf,
    truncated: hasNextPage(envelope),
    records,
    issues
  };
}
