import { describe, expect, it } from "vitest";
import { formatAmount, formatAmountDelta, formatAsset, formatKind, formatPrice, formatRemoval } from "@/app/tools/offer-lifetime/lib/format";

describe("offer lifetime formatting", () => {
  it("keeps seven decimal places and signed deltas", () => {
    expect(formatAmount(10_000_000n)).toBe("1.0000000");
    expect(formatAmountDelta(-5_000_000n)).toBe("-0.5000000");
    expect(formatAmountDelta(20_000_000n)).toBe("+2.0000000");
  });

  it("labels assets, kinds, prices and unproven removals", () => {
    expect(formatAsset({ type: "native", key: "native" })).toBe("XLM (native)");
    expect(formatKind("offer_removed")).toBe("retired");
    expect(formatPrice({ n: 3n, d: 1n })).toBe("3/1");
    expect(formatRemoval("removed_cause_unproven")).toBe("removed; fill not proven");
  });
});
