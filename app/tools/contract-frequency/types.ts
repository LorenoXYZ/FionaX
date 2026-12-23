export const SUPPORTED_NETWORKS = ["testnet", "mainnet"] as const;
export type FrequencyNetwork = (typeof SUPPORTED_NETWORKS)[number];

export const EFFECT_KINDS = ["committed", "attempted", "failed"] as const;
export type EffectKind = (typeof EFFECT_KINDS)[number];

export type FrequencyErrorCode =
  | "secret_rejected"
  | "too_large"
  | "invalid_input"
  | "malformed_data"
  | "unsupported_variant";

export interface FieldIssue {
  field: string;
  message: string;
}

export class FrequencyFailure extends Error {
  constructor(
    public code: FrequencyErrorCode,
    message: string,
    public issues: FieldIssue[] = [{ field: "$", message }]
  ) {
    super(message);
  }
}

export interface PathStep {
  contractId: string;
  functionName: string;
}

export interface TreeNode {
  contractId: string;
  functionName: string;
  children: TreeNode[];
  truncated: boolean;
}

export interface InvocationRecord {
  id: string;
  ledger: string;
  effect: EffectKind | null;
  root: TreeNode;
  index: number;
}

export interface FrequencyInput {
  network: FrequencyNetwork;
  invocations: InvocationRecord[];
}

export interface WalkNode {
  invocationId: string;
  invocationIndex: number;
  ledger: string | null;
  contractId: string;
  functionName: string;
  depth: number;
  parentPath: PathStep[];
  effect: EffectKind | null;
  truncated: boolean;
  nodeIndex: number;
}

export interface WalkExclusion {
  invocationId: string;
  invocationIndex: number;
  field: string;
  reason: "depth_bound" | "node_bound" | "truncated_subtree" | "missing_effect";
  parentPath: PathStep[];
  message: string;
}

export interface WalkResult {
  nodes: WalkNode[];
  exclusions: WalkExclusion[];
  incomplete: boolean;
}

export interface CallSource {
  invocationId: string;
  invocationIndex: number;
  ledger: string | null;
  depth: number;
  parentPath: PathStep[];
  effect: EffectKind | null;
  nodeIndex: number;
}

export interface CallCountRow {
  key: string;
  contractId: string;
  functionName: string;
  committedDirect: number;
  committedNested: number;
  attemptDirect: number;
  attemptNested: number;
  failedDirect: number;
  failedNested: number;
  unknownDirect: number;
  unknownNested: number;
  sources: CallSource[];
}

export interface CallCountResult {
  rows: CallCountRow[];
}

export interface FrequencyResult {
  network: FrequencyNetwork;
  walk: WalkResult;
  counts: CallCountResult;
  empty: boolean;
  incomplete: boolean;
  notes: string[];
}

export interface FrequencyError {
  code: FrequencyErrorCode;
  issues: FieldIssue[];
}

export type FrequencyOutcome =
  | { ok: true; result: FrequencyResult }
  | { ok: false; error: FrequencyError };

export type FrequencyState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "success"; result: FrequencyResult }
  | { status: "error"; error: FrequencyError };
