export type NetworkId = "testnet" | "mainnet" | "unknown";

export type PaymentCalendarErrorCode =
  | "invalid_input"
  | "too_large"
  | "secret_rejected"
  | "malformed_json"
  | "malformed_record";

export interface FieldIssue {
  code: PaymentCalendarErrorCode | "incomplete_field";
  message: string;
  row?: number;
  field?: string;
}

export interface PaymentCalendarError {
  code: PaymentCalendarErrorCode;
  message: string;
  issues: FieldIssue[];
}

export interface PaymentCalendarInput {
  raw: string;
}

export type AssetType = "native" | "credit_alphanum4" | "credit_alphanum12";

export interface NormalizedPayment {
  row: number;
  id: string;
  pagingToken: string;
  createdAt: string;
  createdAtMs: number;
  from: string;
  to: string;
  toMuxed?: string;
  toMuxedId?: string;
  amount: string;
  amountStroops: bigint;
  assetType: AssetType;
  assetCode: string;
  assetIssuer: string;
  transactionHash: string;
  operationType: string;
}

export interface Exclusion {
  row: number;
  id?: string;
  reason: string;
}

export type PatternKind = "weekly" | "calendar_month" | "one_off" | "irregular" | "unconfirmed";

export interface SkippedPeriod {
  expectedAt: string;
  kind: "week" | "month";
}

export interface CalendarOccurrence {
  at: string;
  estimate: boolean;
  sourceRow?: number;
  sourceId?: string;
}

export interface PaymentSeries {
  key: string;
  recipient: string;
  recipientBase: string;
  muxedId?: string;
  assetType: AssetType;
  assetCode: string;
  assetIssuer: string;
  amount: string;
  amountStroops: bigint;
  payments: NormalizedPayment[];
  pattern: PatternKind;
  utcToleranceMs: number;
  skipped: SkippedPeriod[];
  occurrences: CalendarOccurrence[];
  nextEstimates: CalendarOccurrence[];
  incomplete: boolean;
  notes: string[];
}

export type ResultKind = "calendar" | "empty" | "incomplete";

export interface PaymentCalendarResult {
  kind: ResultKind;
  network: NetworkId;
  sourceAccount?: string;
  asOf: string;
  utcToleranceMs: number;
  payments: NormalizedPayment[];
  exclusions: Exclusion[];
  series: PaymentSeries[];
  issues: FieldIssue[];
  truncated: boolean;
  notes: string[];
}

export interface ParsedExport {
  network: NetworkId;
  sourceAccount?: string;
  asOf?: string;
  truncated: boolean;
  records: unknown[];
  issues: FieldIssue[];
}
