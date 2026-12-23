import { copy } from "@/app/tools/fee-trends/copy";
import { integerToString } from "@/app/tools/fee-trends/lib/integer-fee";
import type { FeeSeriesKind, PercentileTrend } from "@/app/tools/fee-trends/types";

export function formatFee(value: bigint | null): string {
  if (value === null) return copy.missingValue;
  return `${integerToString(value)} ${copy.stroopsUnit}`;
}

export function formatAbsoluteChange(value: bigint | null): string {
  if (value === null) return copy.missingValue;
  if (value > 0n) return `+${integerToString(value)} ${copy.stroopsUnit}`;
  if (value < 0n) return `${integerToString(value)} ${copy.stroopsUnit}`;
  return `0 ${copy.stroopsUnit}`;
}

export function formatSeriesLabel(series: FeeSeriesKind): string {
  return series === "fee_charged" ? copy.chargedSeries : copy.maxFeeSeries;
}

export function formatTrendNote(trend: PercentileTrend): string {
  if (trend.observationCount < 2) return copy.noteSparse;
  if (trend.zeroBaseline) return copy.noteZeroBaseline;
  if (trend.missingCount > 0) return copy.notePartial;
  return copy.noteComplete;
}

export function formatResultValue(value: string): string {
  return value.trim();
}
