export type HolderNetwork = "testnet" | "mainnet" | "futurenet";

export type IssuedAssetType = "credit_alphanum4" | "credit_alphanum12";

export interface IssuedAsset {
  type: IssuedAssetType;
  code: string;
  issuer: string;
}

export interface FieldIssue {
  field: string;
  row?: number;
  message: string;
}

export type HolderConcentrationErrorCode =
  | "invalid_input"
  | "malformed_data"
  | "unsupported_variant"
  | "too_large"
  | "secret_rejected"
  | "identity_invalid"
  | "row_invalid";

export interface HolderConcentrationError {
  code: HolderConcentrationErrorCode;
  message: string;
  issues: FieldIssue[];
}

export interface SnapshotEnvelope {
  source: "snapshot" | "horizon_page";
  network: unknown;
  snapshotAt: unknown;
  asset: unknown;
  records: unknown[];
  complete: unknown;
  nextLink: unknown;
  pagingNext: unknown;
}

export interface HolderConcentrationInput {
  envelope: SnapshotEnvelope;
  topN: number;
}

export interface NormalizedHolder {
  accountId: string;
  asset: IssuedAsset;
  assetKey: string;
  balanceStroops: bigint;
  originalBalance: string;
  sourceRow: number;
}

export interface RankingExclusion {
  sourceRow: number;
  accountId?: string;
  assetKey?: string;
  reason: string;
}

export interface SnapshotIdentity {
  network: HolderNetwork;
  snapshotAt: string;
  asset: IssuedAsset;
  assetKey: string;
}

export interface RankingSuccess {
  identity: SnapshotIdentity;
  holders: NormalizedHolder[];
  exclusions: RankingExclusion[];
  duplicates: RankingExclusion[];
  incomplete: boolean;
  incompleteReason?: string;
  groups: { assetKey: string; accountCount: number }[];
}

export interface ShareRow {
  rank: number;
  accountId: string;
  balanceStroops: bigint;
  shareNumerator: bigint;
  shareDenominator: bigint;
  cumulativeStroops: bigint;
  sourceRow: number;
}

export interface ShareCurve {
  observedTotalStroops: bigint;
  holderCount: number;
  topN: number;
  rows: ShareRow[];
  topNStroops: bigint;
  remainderStroops: bigint;
  zeroSupply: boolean;
}

export interface HolderConcentrationResult {
  ranking: RankingSuccess;
  curve: ShareCurve;
  empty: boolean;
}

export type HolderViewStatus = "idle" | "loading" | "success" | "error";
