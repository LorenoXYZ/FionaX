import { describe, expect, it } from "vitest";
import { formatAbsoluteChange, formatFee, formatResultValue, formatTrendNote } from "@/app/tools/fee-trends/lib/format";
import { findTrend, runFeeTrends } from "@/app/tools/fee-trends/lib/feeTrends";
import { normalJson } from "./fixtures/normal.fixture";
import { zeroBaselineJson } from "./fixtures/boundary.fixture";

describe("fee trend formatting", () => {
  it("formats stroops without floating point", () => {
    expect(formatFee(100n)).toBe("100 stroops");
    expect(formatFee(null)).toBe("—");
    expect(formatAbsoluteChange(40n)).toBe("+40 stroops");
    expect(formatAbsoluteChange(-5n)).toBe("-5 stroops");
    expect(formatResultValue("  12  ")).toBe("12");
  });

  it("marks a zero baseline trend", () => {
    const result = runFeeTrends({ raw: zeroBaselineJson, intervalFrom: "", intervalTo: "" });
    const trend = findTrend(result, "fee_charged", "p10");
    expect(trend).toBeDefined();
    if (!trend) return;
    expect(formatTrendNote(trend)).toBe("zero-baseline");
  });

  it("marks a complete sample trend", () => {
    const result = runFeeTrends({ raw: normalJson, intervalFrom: "", intervalTo: "" });
    const trend = findTrend(result, "fee_charged", "p50");
    expect(trend).toBeDefined();
    if (!trend) return;
    expect(formatTrendNote(trend)).toBe("complete");
  });
});
