import { describe, expect, it } from "vitest";
import { analyzeExport } from "@/app/tools/payment-calendar/lib/paymentCalendar";
import { CalendarFailure } from "@/app/tools/payment-calendar/lib/paymentCalendar.errors";
import { compactNormalExport } from "./fixtures/normal.fixture";
import { malformedAmountExport } from "./fixtures/malformed.fixture";
import { emptyRecordsExport, truncatedExport, twoPaymentExport, unknownNetworkExport } from "./fixtures/incomplete.fixture";

describe("runPaymentCalendar", () => {
  it("builds a calendar from the compact normal export", () => {
    const result = analyzeExport(compactNormalExport);
    expect(result.kind).toBe("calendar");
    expect(result.series.some((series) => series.pattern === "weekly")).toBe(true);
    expect(result.series.some((series) => series.pattern === "one_off")).toBe(true);
  });

  it("distinguishes empty, incomplete, and invalid outcomes", () => {
    expect(analyzeExport(emptyRecordsExport).kind).toBe("empty");
    expect(analyzeExport(truncatedExport).kind).toBe("incomplete");
    expect(analyzeExport(twoPaymentExport).kind).toBe("incomplete");
    expect(analyzeExport(unknownNetworkExport).kind).toBe("incomplete");
    expect(() => analyzeExport(malformedAmountExport)).not.toThrow();
    const partial = analyzeExport(malformedAmountExport);
    expect(partial.kind).toBe("incomplete");
    expect(partial.issues.some((issue) => issue.row === 2 && issue.field === "amount")).toBe(true);
  });

  it("fails closed when every row is malformed", () => {
    const raw = JSON.stringify({
      network: "testnet",
      _embedded: { records: [{ type: "payment", amount: 1 }] }
    });
    expect(() => analyzeExport(raw)).toThrow(CalendarFailure);
  });
});
