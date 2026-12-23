import { describe, expect, it } from "vitest";
import { parseAmountToStroops, stroopsToAmount } from "@/app/tools/holder-concentration/lib/amount";

describe("amount parsing", () => {
  it("keeps seven decimal places exact", () => {
    const parsed = parseAmountToStroops("0.0000001");
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    expect(parsed.stroops).toBe(1n);
    expect(stroopsToAmount(parsed.stroops)).toBe("0.0000001");
  });

  it("rejects numeric JSON amounts and extra decimals", () => {
    expect(parseAmountToStroops(1.5).ok).toBe(false);
    expect(parseAmountToStroops("1.00000001").ok).toBe(false);
  });

  it("accepts the signed 64-bit maximum", () => {
    const parsed = parseAmountToStroops("922337203685.4775807");
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    expect(parsed.stroops).toBe(9_223_372_036_854_775_807n);
  });
});
