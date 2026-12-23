import { describe, expect, it } from "vitest";
import { formatIssue, formatResultValue, formatTolerance } from "@/app/tools/payment-calendar/lib/format";
import { stroopsToAmount } from "@/app/tools/payment-calendar/lib/amount";

describe("format helpers", () => {
  it("trims display values", () => {
    expect(formatResultValue("  example  ")).toBe("example");
  });

  it("renders exact stroops and the documented UTC tolerance", () => {
    expect(stroopsToAmount(10000001n)).toBe("1.0000001");
    expect(formatTolerance()).toBe("12 hours UTC");
  });

  it("includes row and field references in validation text", () => {
    expect(formatIssue({ code: "malformed_record", message: "amount is invalid.", row: 4, field: "amount" })).toBe(
      "Row 4, field amount: amount is invalid."
    );
  });
});
