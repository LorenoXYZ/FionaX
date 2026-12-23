import { integerToString } from "@/app/tools/fee-trends/lib/integer-fee";
import type { FeeSeriesKind, PercentileTrend } from "@/app/tools/fee-trends/types";

export function formatFee(value: bigint | null): string {
  if (value === null) return "—";
  return `${integerToString(value)} stroops`;
}

export function formatAbsoluteChange(value: bigint | null): string {
  if (value === null) return "—";
  if (value > 0n) return `+${integerToString(value)} stroops`;
  if (value < 0n) return `${integerToString(value)} stroops`;
  return "0 stroops";
}

export function formatSeriesLabel(series: FeeSeriesKind): string {
  return series === "fee_charged" ? "Charged fees" : "Maximum bids";
}

export function formatTrendNote(trend: PercentileTrend): string {
  if (trend.observationCount < 2) return "sparse";
  if (trend.zeroBaseline) return "zero-baseline";
  if (trend.missingCount > 0) return "partial";
  return "complete";
}

export function formatResultValue(value: string): string {
  return value.trim();
}
