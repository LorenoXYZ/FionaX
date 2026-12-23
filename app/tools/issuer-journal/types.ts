export type IssuerJournalErrorCode =
  | "invalid_input"
  | "malformed_data"
  | "unsupported_variant"
  | "too_large"
  | "secret_rejected";

export interface FieldError {
  field: string;
  row?: number;
  message: string;
}

export interface IssuerJournalError {
  code: IssuerJournalErrorCode;
  message: string;
  fields: FieldError[];
}

export type StellarNetworkName = "testnet" | "mainnet" | "unspecified";

export type IssuedAssetType = "credit_alphanum4" | "credit_alphanum12";

export interface SelectedAsset {
  type: IssuedAssetType;
  code: string;
  issuer: string;
}

export type InputSource = "envelope" | "array" | "horizon_page";

export interface IssuerJournalInput {
  network: StellarNetworkName;
  asset: SelectedAsset;
  records: unknown[];
  source: InputSource;
}

export type FlowKind = "issuer_to_holder" | "holder_to_issuer" | "peer";

export type ExclusionKind =
  | "failed_payment"
  | "mixed_issuer"
  | "other_asset"
  | "unsupported_operation"
  | "self_transfer"
  | "malformed"
  | "incomplete";

export interface ParsedPayment {
  index: number;
  id: string;
  type: string;
  from: string;
  to: string;
  amountStroops: bigint;
  asset: SelectedAsset | { type: "native" } | SelectedAsset;
  successful?: boolean;
  createdAt?: string;
}

export interface ClassifiedFlow {
  index: number;
  id: string;
  type: string;
  from: string;
  to: string;
  amountStroops: bigint;
  kind: FlowKind;
  createdAt?: string;
}

export interface ExcludedRow {
  index: number;
  id?: string;
  kind: ExclusionKind;
  field?: string;
  reason: string;
}

export interface IssuerFlowsResult {
  classified: ClassifiedFlow[];
  excluded: ExcludedRow[];
  issuerToHolderCount: number;
  holderToIssuerCount: number;
  peerCount: number;
}

export interface JournalLink {
  index: number;
  id: string;
  href: string;
  amountStroops: bigint;
}

export interface CumulativeStep {
  index: number;
  id: string;
  href: string;
  kind: FlowKind;
  amountStroops: bigint;
  grossIssues: bigint;
  redemptions: bigint;
  netMovement: bigint;
}

export interface MovementJournal {
  grossIssues: bigint;
  redemptions: bigint;
  netMovement: bigint;
  peerVolume: bigint;
  issueLinks: JournalLink[];
  redemptionLinks: JournalLink[];
  peerLinks: JournalLink[];
  cumulative: CumulativeStep[];
}

export type JournalOutcome = "journal" | "empty" | "incomplete";

export interface IssuerJournalResult {
  network: StellarNetworkName;
  asset: SelectedAsset;
  source: InputSource;
  outcome: JournalOutcome;
  flows: IssuerFlowsResult;
  journal: MovementJournal;
  notes: string[];
}

export type IssuerJournalState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "success"; result: IssuerJournalResult }
  | { status: "error"; error: IssuerJournalError };

export type IssuerJournalAction =
  | { type: "submit_start" }
  | { type: "submit_success"; result: IssuerJournalResult }
  | { type: "submit_error"; error: IssuerJournalError }
  | { type: "reset" };
