export type TokenEventLedgerErrorCode =
  | "invalid_input"
  | "malformed_data"
  | "unsupported_variant"
  | "too_large"
  | "secret_key";

export interface TokenEventLedgerError {
  code: TokenEventLedgerErrorCode;
  message: string;
  refs?: string[];
}

export type TransferLayout = "flat" | "topics-i128" | "topics-map" | "cap67";

export type InputSource = "array" | "events" | "records" | "get_events";

export interface ParsedLedgerInput {
  events: unknown[];
  account: string | null;
  network: string | null;
  source: InputSource;
}

export interface TokenEventLedgerRequest {
  raw: string;
  account: string;
}

export interface NormalizedTransferEvent {
  sourceIndex: number;
  eventId: string;
  contract: string;
  sender: string;
  destination: string;
  rawUnits: string;
  decimals: number | null;
  layout: TransferLayout;
  ledger: string | null;
  network: string | null;
  issuer: string | null;
  asset: string | null;
  incompleteFields: string[];
  anchorId: string;
}

export type ExclusionReason =
  | "duplicate_event"
  | "self_transfer"
  | "unrelated"
  | "non_transfer"
  | "system_or_diagnostic"
  | "unsuccessful";

export interface ExcludedEvent {
  sourceIndex: number;
  eventId: string | null;
  contract: string | null;
  reason: ExclusionReason;
  detail: string;
  anchorId: string;
}

export type MovementDirection = "in" | "out";

export interface TokenMovement {
  contract: string;
  eventId: string;
  sourceIndex: number;
  signedUnits: string;
  rawUnits: string;
  direction: MovementDirection;
  decimals: number | null;
  runningUnits: string;
  anchorId: string;
}

export interface ContractStatement {
  contract: string;
  decimals: number | null;
  decimalsMissing: boolean;
  netUnits: string;
  incomingUnits: string;
  outgoingUnits: string;
  issuer: string | null;
  asset: string | null;
  movements: TokenMovement[];
}

export type AnalysisOutcome = "complete" | "incomplete" | "empty";

export interface TokenEventLedgerResult {
  account: string;
  events: NormalizedTransferEvent[];
  exclusions: ExcludedEvent[];
  statements: ContractStatement[];
  outcome: AnalysisOutcome;
  network: string | null;
  source: InputSource;
}

export interface SampleCatalogEntry {
  title: string;
  annotation: string;
  json: string;
  expected: {
    account: string;
    token1: string;
    token2: string;
    token1Net: string;
    token2Net: string;
    eventCount: number;
  };
}

export type TokenEventLedgerStatus = "idle" | "loading" | "success" | "error";

export type TokenEventLedgerState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "success"; result: TokenEventLedgerResult }
  | { status: "error"; error: TokenEventLedgerError };
