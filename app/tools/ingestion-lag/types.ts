export type Source = "horizon" | "tip";
export type ErrorCode = "invalid_input" | "too_large";
export interface ToolError { code: ErrorCode; message: string }
export interface Observation {
  source: Source;
  row: number;
  network: string;
  observedAt: string;
  timeMs: number;
  ledger: bigint;
}
export interface Input {
  horizon: Observation[];
  tip: Observation[];
  toleranceSeconds: number;
  maxGapSeconds: number;
  thresholdLedgers: bigint;
}
export interface Pair {
  horizon: Observation;
  tip: Observation;
  skewSeconds: number;
  lag: bigint;
}
export interface Episode {
  network: string;
  first: Pair;
  last: Pair;
  samples: number;
  durationSeconds: number;
  peakAbsoluteLag: bigint;
}
export interface Result {
  kind: "complete" | "incomplete" | "empty";
  input: Input;
  pairs: Pair[];
  unmatchedHorizon: Observation[];
  unmatchedTip: Observation[];
  episodes: Episode[];
}
