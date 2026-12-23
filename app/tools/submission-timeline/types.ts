export type SubmissionTimelineErrorCode =
  | "invalid_input"
  | "malformed_data"
  | "unsupported_variant"
  | "too_large";

export interface SubmissionTimelineError {
  code: SubmissionTimelineErrorCode;
  message: string;
  fieldErrors?: FieldError[];
}

export interface FieldError {
  row?: number;
  group?: number;
  field?: string;
  message: string;
}

export type InputSource = "array" | "attempts_object" | "attempt_groups";

export type RpcMethod = "sendTransaction" | "getTransaction";

export type SendStatus = "PENDING" | "DUPLICATE" | "TRY_AGAIN_LATER" | "ERROR";

export type PollStatus = "SUCCESS" | "FAILED" | "NOT_FOUND";

export type AttemptStatus = SendStatus | PollStatus;

export type TerminalStatus = "SUCCESS" | "FAILED";

export interface SubmissionTimelineRow {
  raw: unknown;
  row: number;
  group?: number;
}

export interface SubmissionTimelineInput {
  source: InputSource;
  rows: SubmissionTimelineRow[];
  network?: string;
}

export interface NormalizedAttempt {
  index: number;
  row: number;
  group?: number;
  network: string;
  hash: string;
  timestamp: string;
  timestampMs: bigint;
  method: RpcMethod;
  status: AttemptStatus;
  id?: string;
}

export interface ExcludedAttempt {
  row: number;
  group?: number;
  type: string;
  reason: string;
}

export interface AttemptGroup {
  key: string;
  network: string;
  hash: string;
  attempts: NormalizedAttempt[];
}

export type ContradictionKind = "terminal_conflict" | "status_reversal" | "success_after_error";

export interface Contradiction {
  kind: ContradictionKind;
  message: string;
  rows: number[];
}

export interface StatusTimeline {
  key: string;
  network: string;
  hash: string;
  attempts: NormalizedAttempt[];
  firstTimestamp: string;
  firstTimestampMs: bigint;
  firstTerminal?: NormalizedAttempt;
  elapsedMs?: bigint;
  terminalStatus?: TerminalStatus;
  duplicateCount: number;
  notFoundCount: number;
  tryAgainCount: number;
  incomplete: boolean;
  contradictions: Contradiction[];
}

export interface SubmissionTimelineResult {
  source: InputSource;
  network?: string;
  attempts: NormalizedAttempt[];
  groups: AttemptGroup[];
  timelines: StatusTimeline[];
  exclusions: ExcludedAttempt[];
  rowErrors: FieldError[];
  empty: boolean;
  incomplete: boolean;
  contradictionCount: number;
}
