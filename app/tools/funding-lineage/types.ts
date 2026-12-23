export type StellarNetworkName = "testnet" | "mainnet";

export type FundingLineageErrorCode =
  | "invalid_input"
  | "malformed_data"
  | "unsupported_variant"
  | "too_large"
  | "secret_rejected"
  | "empty_result";

export interface FieldIssue {
  row?: number;
  field: string;
  message: string;
}

export interface FundingLineageError {
  code: FundingLineageErrorCode;
  message: string;
  issues: FieldIssue[];
}

export interface FundingLineageInput {
  network: StellarNetworkName;
  account: string;
  roots: string[];
  records: unknown[];
  source: "document" | "array" | "horizon_page";
}

export interface NativeAssetIdentity {
  type: "native";
}

export interface IssuedAssetIdentity {
  type: "credit_alphanum4" | "credit_alphanum12";
  code: string;
  issuer: string;
}

export type AssetIdentity = NativeAssetIdentity | IssuedAssetIdentity;

export interface CreationRecord {
  row: number;
  operationId: string;
  pagingToken: string;
  transactionHash: string;
  createdAt: string;
  createdAtMs: number;
  funder: string;
  account: string;
  startingBalanceStroops: string;
  successful: boolean;
  asset: AssetIdentity;
  network: StellarNetworkName;
}

export interface ExcludedRecord {
  row: number;
  reason: string;
  operationId?: string;
  transactionHash?: string;
}

export interface CreationEdge {
  from: string;
  to: string;
  record: CreationRecord;
}

export interface CreationGraph {
  network: StellarNetworkName;
  nodes: string[];
  edges: CreationEdge[];
  records: CreationRecord[];
  exclusions: ExcludedRecord[];
}

export interface PathStep {
  account: string;
  funder: string;
  row: number;
  operationId: string;
  transactionHash: string;
  createdAt: string;
  startingBalanceStroops: string;
}

export type PathFlag = "cycle" | "missing_ancestor" | "time_gap";

export interface FundingPath {
  kind: "earliest" | "recreation";
  steps: PathStep[];
  flags: PathFlag[];
  missingAncestor?: string;
  cycleAt?: string;
}

export interface SharedFunderFinding {
  funder: string;
  accounts: string[];
  rows: number[];
}

export interface RecreationFinding {
  account: string;
  incarnations: Array<{
    row: number;
    funder: string;
    createdAt: string;
    transactionHash: string;
  }>;
}

export type EvidenceStatus = "complete" | "incomplete" | "empty";

export interface FundingLineageResult {
  network: StellarNetworkName;
  account: string;
  status: EvidenceStatus;
  graph: CreationGraph;
  earliestPath: FundingPath | null;
  recreationPaths: FundingPath[];
  recreations: RecreationFinding[];
  sharedFunders: SharedFunderFinding[];
  notes: string[];
}

export class FundingLineageFailure extends Error {
  constructor(
    public code: FundingLineageErrorCode,
    message: string,
    public issues: FieldIssue[] = []
  ) {
    super(message);
    this.name = "FundingLineageFailure";
  }
}
