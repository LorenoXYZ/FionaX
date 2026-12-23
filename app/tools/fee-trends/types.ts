export const PERCENTILE_KEYS = [
  "p10",
  "p20",
  "p30",
  "p40",
  "p50",
  "p60",
  "p70",
  "p80",
  "p90",
  "p95",
  "p99"
] as const;

export type PercentileKey = (typeof PERCENTILE_KEYS)[number];

export const STAT_KEYS = ["min", "max", "mode"] as const;
export type StatKey = (typeof STAT_KEYS)[number];

export type FeeSeriesKind = "fee_charged" | "max_fee";

export const FEE_SERIES: readonly FeeSeriesKind[] = ["fee_charged", "max_fee"];

export type FeeTrendsErrorCode =
  | "invalid_input"
  | "malformed_data"
  | "unsupported_variant"
  | "too_large"
  | "secret_key";

export interface FeeTrendsError {
  code: FeeTrendsErrorCode;
  message: string;
  refs?: string[];
}

export interface FeeDistribution {
  min: bigint | null;
  max: bigint | null;
  mode: bigint | null;
  percentiles: Partial<Record<PercentileKey, bigint>>;
}

export interface NormalizedFeeSample {
  sourceIndex: number;
  observedAt: string;
  lastLedger: string;
  lastLedgerBaseFee: bigint | null;
  ledgerCapacityUsage: string | null;
  network: string | null;
  feeCharged: FeeDistribution | null;
  maxFee: FeeDistribution | null;
  incompleteFields: string[];
  anchorId: string;
}

export type ExclusionReason = "repeated_ledger" | "outside_interval";

export interface SampleExclusion {
  sourceIndex: number;
  lastLedger: string;
  observedAt: string;
  reason: ExclusionReason;
  detail: string;
}

export interface IntervalSelection {
  from: string | null;
  to: string | null;
  kind: "date" | "ledger" | "none";
}

export interface ParsedFeeStatsInput {
  snapshots: unknown[];
  interval: IntervalSelection;
  network: string | null;
  source: "array" | "snapshots" | "fee_stats" | "single_horizon";
}

export interface FeeTrendsRequest {
  raw: string;
  intervalFrom: string;
  intervalTo: string;
}

export interface PercentileTrend {
  series: FeeSeriesKind;
  percentile: PercentileKey;
  startLedger: string | null;
  endLedger: string | null;
  startObservedAt: string | null;
  endObservedAt: string | null;
  startValue: bigint | null;
  endValue: bigint | null;
  absoluteChange: bigint | null;
  zeroBaseline: boolean;
  observationCount: number;
  missingCount: number;
  sourceAnchors: string[];
}

export interface MissingObservation {
  series: FeeSeriesKind;
  percentile: PercentileKey;
  lastLedger: string;
  observedAt: string;
  sourceIndex: number;
  anchorId: string;
}

export type AnalysisOutcome = "complete" | "incomplete" | "empty";

export interface FeeTrendsResult {
  samples: NormalizedFeeSample[];
  exclusions: SampleExclusion[];
  trends: PercentileTrend[];
  missing: MissingObservation[];
  outcome: AnalysisOutcome;
  interval: IntervalSelection;
  network: string | null;
  source: ParsedFeeStatsInput["source"];
}

export interface SampleCatalogEntry {
  title: string;
  annotation: string;
  json: string;
  expected: {
    chargedP50AbsoluteChange: string;
    chargedP90AbsoluteChange: string;
    maxFeeP50AbsoluteChange: string;
    maxFeeP90AbsoluteChange: string;
    sampleCount: number;
  };
}

export type FeeTrendsStatus = "idle" | "loading" | "success" | "error";

export type FeeTrendsState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "success"; result: FeeTrendsResult }
  | { status: "error"; error: FeeTrendsError };
