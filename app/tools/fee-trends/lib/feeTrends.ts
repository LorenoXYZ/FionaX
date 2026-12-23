import { excludeRepeatedLedgers, normalizeFeeSamples } from "@/app/tools/fee-trends/lib/fee-samples";
import { FeeTrendsFailure } from "@/app/tools/fee-trends/lib/feeTrends.errors";
import { applyInterval, resolveInterval } from "@/app/tools/fee-trends/lib/interval-select";
import { buildPercentileTrends, collectMissingObservations } from "@/app/tools/fee-trends/lib/percentile-trends";
import { validateFeeTrendsInput } from "@/app/tools/fee-trends/schema";
import type { AnalysisOutcome, FeeTrendsRequest, FeeTrendsResult } from "@/app/tools/fee-trends/types";

function outcomeFor(sampleCount: number, incomplete: boolean): AnalysisOutcome {
  if (sampleCount === 0) return "empty";
  if (incomplete) return "incomplete";
  return "complete";
}

export function runFeeTrends(request: FeeTrendsRequest): FeeTrendsResult {
  const validated = validateFeeTrendsInput(request.raw);
  if (!validated.ok) {
    throw new FeeTrendsFailure(validated.error.code, validated.error.message, validated.error.refs ?? []);
  }

  const normalized = normalizeFeeSamples(validated.parsed.snapshots);
  if (normalized.errors.length > 0) {
    throw new FeeTrendsFailure("malformed_data", normalized.errors[0] ?? "Malformed fee_stats snapshot.", normalized.errors);
  }

  const interval = resolveInterval(request.intervalFrom, request.intervalTo, validated.parsed.interval);
  if (!interval.ok) {
    throw new FeeTrendsFailure("invalid_input", interval.message, ["interval"]);
  }

  const deduped = excludeRepeatedLedgers(normalized.samples);
  const filtered = applyInterval(deduped.kept, interval.interval);
  const samples = filtered.kept;
  const exclusions = [...deduped.exclusions, ...filtered.exclusions];
  const missing = collectMissingObservations(samples);
  const trends = buildPercentileTrends(samples);
  const incomplete = samples.some((sample) => sample.incompleteFields.length > 0) || missing.length > 0;

  return {
    samples,
    exclusions,
    trends,
    missing,
    outcome: outcomeFor(samples.length, incomplete && samples.length > 0),
    interval: interval.interval,
    network: validated.parsed.network ?? samples[0]?.network ?? null,
    source: validated.parsed.source
  };
}

export function findTrend(result: FeeTrendsResult, series: "fee_charged" | "max_fee", percentile: string) {
  return result.trends.find((trend) => trend.series === series && trend.percentile === percentile);
}
