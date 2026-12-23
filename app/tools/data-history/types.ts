import type { StellarNetwork } from "@/lib/stellar/horizon";

export const MAX_INPUT_CHARS = 120_000;
export const MAX_RECORDS = 200;
export const NAME_MAX_BYTES = 64;
export const VALUE_MAX_BYTES = 64;

export type DataHistoryErrorCode =
  | "invalid_input"
  | "malformed_data"
  | "too_large"
  | "secret_rejected"
  | "unsupported_variant";

export interface FieldError {
  code: DataHistoryErrorCode;
  message: string;
  field?: string;
  row?: number;
}

export type DataHistoryNetwork = StellarNetwork;

/** Distinguishes a missing key, a deletion, and a stored byte string including zero bytes. */
export type StoredValue =
  | { kind: "absent" }
  | { kind: "deleted" }
  | { kind: "bytes"; byteLength: number; base64: string; hex: string; text: string | null };

export interface DataWrite {
  row: number;
  id: string;
  pagingToken: string;
  transactionHash: string;
  accountId: string;
  name: string;
  nameBytes: number;
  successful: boolean;
  operation: "set" | "delete";
  value: StoredValue;
  ledger?: string;
  createdAt?: string;
}

export type ExclusionKind =
  | "unsuccessful"
  | "other_account"
  | "other_name"
  | "other_type"
  | "incomplete";

export interface ExcludedRecord {
  row: number;
  id?: string;
  kind: ExclusionKind;
  reason: string;
}

export interface HistoryGap {
  row?: number;
  field?: string;
  message: string;
}

export interface HistoryStep {
  row: number;
  id: string;
  pagingToken: string;
  transactionHash: string;
  operation: "set" | "delete";
  previous: StoredValue;
  next: StoredValue;
  repeated: boolean;
  absentRemoval: boolean;
  sameTransactionAsPrevious: boolean;
  sourceHref: string;
}

export type HistoryOutcome = "reconstructed" | "empty" | "incomplete";

export interface DataHistoryResult {
  network: DataHistoryNetwork;
  networkPassphrase: string;
  accountId: string;
  name: string;
  nameBytes: number;
  snapshot: StoredValue;
  snapshotPagingToken?: string;
  writes: DataWrite[];
  exclusions: ExcludedRecord[];
  steps: HistoryStep[];
  finalValue: StoredValue;
  gaps: HistoryGap[];
  outcome: HistoryOutcome;
}

export type DataHistoryState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "success"; result: DataHistoryResult }
  | { status: "error"; errors: FieldError[] };

export interface DataHistoryDocument {
  network: unknown;
  networkPassphrase?: unknown;
  accountId: unknown;
  name: unknown;
  snapshot: unknown;
  records?: unknown;
  historyComplete?: unknown;
  expectedFinal?: unknown;
  _embedded?: unknown;
  _links?: unknown;
}
