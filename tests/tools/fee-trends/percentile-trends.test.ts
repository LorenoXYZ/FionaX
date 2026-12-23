import { describe, expect, it } from "vitest";
import { findTrend, runFeeTrends } from "@/app/tools/fee-trends/lib/feeTrends";
import { hasSyntheticNetworkPercentile } from "@/app/tools/fee-trends/lib/percentile-trends";
import { annotatedSample } from "@/app/tools/fee-trends/lib/sample-catalog";
import { normalExpected, normalJson } from "./fixtures/normal.fixture";
import { repeatedLedgerJson, zeroBaselineJson } from "./fixtures/boundary.fixture";
import { incompleteJson } from "./fixtures/incomplete.fixture";

describe("percentile trends", () => {
  it("matches the annotated sample expected output", () => {
    const result = runFeeTrends({ raw: normalJson, intervalFrom: "", intervalTo: "" });
    expect(result.samples).toHaveLength(normalExpected.sampleCount);
    expect(findTrend(result, "fee_charged", "p50")?.absoluteChange).toBe(BigInt(normalExpected.chargedP50AbsoluteChange));
    expect(findTrend(result, "fee_charged", "p90")?.absoluteChange).toBe(BigInt(normalExpected.chargedP90AbsoluteChange));
    expect(findTrend(result, "max_fee", "p50")?.absoluteChange).toBe(BigInt(normalExpected.maxFeeP50AbsoluteChange));
    expect(findTrend(result, "max_fee", "p90")?.absoluteChange).toBe(BigInt(normalExpected.maxFeeP90AbsoluteChange));
    expect(annotatedSample.expected.chargedP50AbsoluteChange).toBe("40");
    expect(hasSyntheticNetworkPercentile(result.trends)).toBe(false);
    expect(result.trends.every((trend) => trend.percentile.startsWith("p"))).toBe(true);
  });

  it("does not average percentiles into a network percentile", () => {
    const result = runFeeTrends({ raw: normalJson, intervalFrom: "", intervalTo: "" });
    const charged = result.trends.filter((trend) => trend.series === "fee_charged");
    const p50 = charged.find((trend) => trend.percentile === "p50");
    const p90 = charged.find((trend) => trend.percentile === "p90");
    expect(p50?.absoluteChange).toBe(40n);
    expect(p90?.absoluteChange).toBe(50n);
    expect(p50?.endValue).toBe(140n);
    expect(p90?.endValue).toBe(300n);
  });

  it("handles sparse percentiles without filling gaps", () => {
    const result = runFeeTrends({ raw: incompleteJson, intervalFrom: "", intervalTo: "" });
    expect(result.outcome).toBe("incomplete");
    const chargedP99 = findTrend(result, "fee_charged", "p99");
    expect(chargedP99?.observationCount).toBe(0);
    expect(chargedP99?.absoluteChange).toBeNull();
    const chargedP50 = findTrend(result, "fee_charged", "p50");
    expect(chargedP50?.absoluteChange).toBe(30n);
    expect(result.missing.some((item) => item.percentile === "p99")).toBe(true);
  });

  it("drops repeated ledgers before computing trends", () => {
    const result = runFeeTrends({ raw: repeatedLedgerJson, intervalFrom: "", intervalTo: "" });
    expect(result.samples).toHaveLength(2);
    expect(result.exclusions.some((item) => item.reason === "repeated_ledger")).toBe(true);
    expect(findTrend(result, "fee_charged", "p50")?.startValue).toBe(0n);
    expect(findTrend(result, "fee_charged", "p50")?.endValue).toBe(80n);
  });

  it("keeps absolute change on a zero baseline without inventing a percent", () => {
    const result = runFeeTrends({ raw: zeroBaselineJson, intervalFrom: "", intervalTo: "" });
    const chargedP10 = findTrend(result, "fee_charged", "p10");
    expect(chargedP10?.zeroBaseline).toBe(true);
    expect(chargedP10?.startValue).toBe(0n);
    expect(chargedP10?.endValue).toBe(50n);
    expect(chargedP10?.absoluteChange).toBe(50n);
    expect(chargedP10).not.toHaveProperty("percentChange");
  });
});
