import { describe, expect, it } from "vitest";
import { formatAmount, rowLabel } from "@/app/tools/refund-coverage/lib/format";
describe("display formatting", () => {
  it("retains every integer digit and source row", () => {
    expect(formatAmount(999999999999999999999999999999n)).toBe("999999999999999999999999999999");
    expect(rowLabel(42)).toBe("CSV row 42");
  });
});
