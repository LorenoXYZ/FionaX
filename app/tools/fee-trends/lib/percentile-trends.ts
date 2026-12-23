import {
  FEE_SERIES,
  PERCENTILE_KEYS,
  type FeeDistribution,
  type FeeSeriesKind,
  type MissingObservation,
  type NormalizedFeeSample,
  type PercentileTrend
} from "@/app/tools/fee-trends/types";

function seriesOf(sample: NormalizedFeeSample, series: FeeSeriesKind): FeeDistribution | null {
  return series === "fee_charged" ? sample.feeCharged : sample.maxFee;
}

function sortSamples(samples: NormalizedFeeSample[]): NormalizedFeeSample[] {
  return [...samples].sort((left, right) => {
    const time = Date.parse(left.observedAt) - Date.parse(right.observedAt);
    if (time !== 0) return time;
    if (BigInt(left.lastLedger) < BigInt(right.lastLedger)) return -1;
    if (BigInt(left.lastLedger) > BigInt(right.lastLedger)) return 1;
    return left.sourceIndex - right.sourceIndex;
  });
}

export function collectMissingObservations(samples: NormalizedFeeSample[]): MissingObservation[] {
  const missing: MissingObservation[] = [];
  for (const sample of sortSamples(samples)) {
    for (const series of FEE_SERIES) {
      const distribution = seriesOf(sample, series);
      for (const percentile of PERCENTILE_KEYS) {
        if (!distribution || distribution.percentiles[percentile] === undefined) {
          missing.push({
            series,
            percentile,
            lastLedger: sample.lastLedger,
            observedAt: sample.observedAt,
            sourceIndex: sample.sourceIndex,
            anchorId: sample.anchorId
          });
        }
      }
    }
  }
  return missing;
}

export function buildPercentileTrends(samples: NormalizedFeeSample[]): PercentileTrend[] {
  const ordered = sortSamples(samples);
  const trends: PercentileTrend[] = [];

  for (const series of FEE_SERIES) {
    for (const percentile of PERCENTILE_KEYS) {
      const observations: Array<{ sample: NormalizedFeeSample; value: bigint }> = [];
      let missingCount = 0;
      for (const sample of ordered) {
        const value = seriesOf(sample, series)?.percentiles[percentile];
        if (value === undefined) {
          missingCount += 1;
          continue;
        }
        observations.push({ sample, value });
      }

      const first = observations[0];
      const last = observations.length > 0 ? observations[observations.length - 1] : undefined;
      const startValue = first?.value ?? null;
      const absoluteChange =
        observations.length >= 2 && startValue !== null && last ? last.value - startValue : observations.length === 1 ? 0n : null;

      trends.push({
        series,
        percentile,
        startLedger: first?.sample.lastLedger ?? null,
        endLedger: last?.sample.lastLedger ?? null,
        startObservedAt: first?.sample.observedAt ?? null,
        endObservedAt: last?.sample.observedAt ?? null,
        startValue,
        endValue: observations.length >= 2 && last ? last.value : startValue,
        absoluteChange,
        zeroBaseline: startValue === 0n,
        observationCount: observations.length,
        missingCount,
        sourceAnchors: observations.map((item) => item.sample.anchorId)
      });
    }
  }

  return trends;
}

export function hasSyntheticNetworkPercentile(trends: PercentileTrend[]): boolean {
  return trends.some((trend) => (trend as { percentile: string }).percentile === "network" || (trend as { percentile: string }).percentile === "average");
}
