export const SIGNER_TYPES = [
  "ed25519_public_key",
  "sha256_hash",
  "preauth_tx",
  "ed25519_signed_payload"
] as const;

export type SignerType = (typeof SIGNER_TYPES)[number];

export type SignerReviewErrorCode =
  | "invalid_input"
  | "malformed_data"
  | "unsupported_variant"
  | "too_large";

export interface FieldIssue {
  path: string;
  message: string;
}

export interface SignerReviewError {
  code: SignerReviewErrorCode;
  message: string;
  issues: FieldIssue[];
}

export interface TimeWindow {
  start: string;
  end: string;
}

export interface CoverageDates {
  start: string | null;
  end: string | null;
}

export interface SignerRecord {
  row: number;
  account: string;
  key: string;
  type: SignerType;
  weight: number | null;
}

export interface ObservationRecord {
  row: number;
  account: string;
  key: string;
  type: SignerType;
  observedAt: string;
  sourceId: string | null;
}

export interface NormalizedInput {
  network: string | null;
  window: TimeWindow;
  coverage: CoverageDates;
  signers: SignerRecord[];
  observations: ObservationRecord[];
  incompleteReasons: string[];
}

export type ExclusionReason = "outside_window" | "outside_coverage" | "unmatched_identity";

export interface ExcludedObservation {
  observation: ObservationRecord;
  reason: ExclusionReason;
}

export interface UsageIndex {
  window: TimeWindow;
  coverage: CoverageDates;
  network: string | null;
  signers: SignerRecord[];
  observations: ObservationRecord[];
  matchedInWindow: ObservationRecord[];
  excluded: ExcludedObservation[];
}

export type EvidenceStatus = "observed" | "unobserved" | "incomplete";

export interface JoinedSigner {
  identity: string;
  account: string;
  key: string;
  type: SignerType;
  weight: number | null;
  signerRow: number;
  matchingObservations: ObservationRecord[];
  lastObservedUse: string | null;
  coverageStart: string | null;
  coverageEnd: string | null;
  evidence: EvidenceStatus;
  notes: string[];
}

export interface ActivityGroup {
  lastObservedDate: string;
  coverageStart: string | null;
  coverageEnd: string | null;
  findings: JoinedSigner[];
}

export type ResultKind = "empty" | "complete" | "incomplete";

export interface SignerReviewResult {
  kind: ResultKind;
  network: string | null;
  window: TimeWindow;
  coverage: CoverageDates;
  index: UsageIndex;
  joined: JoinedSigner[];
  groups: ActivityGroup[];
  incompleteReasons: string[];
  notes: string[];
}

export type SignerReviewState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "empty"; result: SignerReviewResult }
  | { status: "success"; result: SignerReviewResult }
  | { status: "incomplete"; result: SignerReviewResult }
  | { status: "error"; error: SignerReviewError };

export interface WindowFields {
  start: string;
  end: string;
}
