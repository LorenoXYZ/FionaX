export type DriftErrorCode =
  | "invalid_input"
  | "malformed_data"
  | "unsupported_variant"
  | "too_large"
  | "secret_rejected";

export type DriftOutcome = "stable" | "drift" | "empty" | "incomplete";

export type NetworkName = "testnet" | "mainnet" | "futurenet";

export type WindowName = "baseline" | "comparison";

export interface FieldIssue {
  path: string;
  message: string;
}

export interface DriftError {
  code: DriftErrorCode;
  message: string;
  issues: FieldIssue[];
}

export interface LedgerWindowInput {
  startLedger: string;
  endLedger: string;
  events: unknown[];
}

export interface DriftInput {
  network: NetworkName;
  baseline: LedgerWindowInput;
  comparison: LedgerWindowInput;
}

export type ScalarType =
  | "bool"
  | "void"
  | "u32"
  | "i32"
  | "u64"
  | "i64"
  | "u128"
  | "i128"
  | "u256"
  | "i256"
  | "timepoint"
  | "duration"
  | "bytes"
  | "string"
  | "symbol"
  | "address"
  | "error";

export type CompositeType = "vec" | "map";

export type ValueType = ScalarType | CompositeType;

export interface DecodedScalar {
  type: ScalarType;
  value: string | boolean | null;
}

export interface DecodedVec {
  type: "vec";
  value: DecodedValue[];
}

export interface DecodedMapEntry {
  key: DecodedValue;
  value: DecodedValue;
}

export interface DecodedMap {
  type: "map";
  entries: DecodedMapEntry[];
}

export type DecodedValue = DecodedScalar | DecodedVec | DecodedMap;

export interface NormalizedEvent {
  row: number;
  path: string;
  window: WindowName;
  id: string;
  ledger: string;
  contractId: string;
  family: string;
  topics: DecodedValue[];
  data: DecodedValue;
  signature: string;
  topicSignature: string;
  dataSignature: string;
}

export interface ExcludedEvent {
  path: string;
  window: WindowName;
  reason: string;
}

export interface LedgerRef {
  window: WindowName;
  ledger: string;
  id: string;
  path: string;
}

export interface ObservedVariant {
  signature: string;
  countBaseline: number;
  countComparison: number;
  refs: LedgerRef[];
}

export interface FamilyComparison {
  contractId: string;
  family: string;
  status: "stable" | "drift" | "incomplete";
  added: string[];
  removed: string[];
  unchanged: string[];
  variants: ObservedVariant[];
}

export interface DriftSummary {
  contracts: number;
  families: number;
  driftedFamilies: number;
  baselineEvents: number;
  comparisonEvents: number;
  excluded: number;
}

export interface DriftResult {
  network: NetworkName;
  outcome: DriftOutcome;
  notes: string[];
  summary: DriftSummary;
  events: NormalizedEvent[];
  exclusions: ExcludedEvent[];
  families: FamilyComparison[];
  baseline: { startLedger: string; endLedger: string };
  comparison: { startLedger: string; endLedger: string };
}

export type DriftViewState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "success"; result: DriftResult }
  | { status: "error"; error: DriftError };

export type DriftAction =
  | { type: "reset" }
  | { type: "submit" }
  | { type: "succeed"; result: DriftResult }
  | { type: "fail"; error: DriftError };
