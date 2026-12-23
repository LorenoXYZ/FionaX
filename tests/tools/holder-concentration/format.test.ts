import { describe, expect, it } from "vitest";
import { formatAmount, formatExactShare, formatSharePercent } from "@/app/tools/holder-concentration/lib/format";

describe("format helpers", () => {
  it("prints stroops as seven-decimal amounts", () => {
    expect(formatAmount(1_000_000_000n)).toBe("100.0000000");
    expect(formatAmount(1n)).toBe("0.0000001");
  });

  it("truncates percents to four decimals and keeps the exact fraction", () => {
    expect(formatSharePercent(1n, 3n)).toBe("33.3333%");
    expect(formatExactShare(1n, 3n)).toBe("1/3");
    expect(formatSharePercent(1n, 0n)).toBe("undefined");
  });
});
