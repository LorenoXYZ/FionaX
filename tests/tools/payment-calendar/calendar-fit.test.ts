import { describe, expect, it } from "vitest";
import { analyzeExport } from "@/app/tools/payment-calendar/lib/paymentCalendar";
import { UTC_TOLERANCE_MS } from "@/app/tools/payment-calendar/lib/limits";
import { SAMPLE_EXPORT, SAMPLE_ISSUER_A, SAMPLE_MONTHLY, SAMPLE_ONE_OFF, SAMPLE_WEEKLY } from "@/app/tools/payment-calendar/lib/sample-export";
import { boundaryExport } from "./fixtures/boundary.fixture";
import { MONTHLY, WEEKLY } from "./fixtures/keys.fixture";

describe("calendar fit", () => {
  it("fits the annotated sample with skipped weeks, leap February, estimates, and a one-off", () => {
    const result = analyzeExport(SAMPLE_EXPORT);
    expect(result.network).toBe("testnet");
    expect(result.utcToleranceMs).toBe(UTC_TOLERANCE_MS);
    expect(result.exclusions.some((item) => item.reason.includes("Duplicate"))).toBe(true);

    const monthly = result.series.find(
      (series) => series.recipientBase === SAMPLE_MONTHLY && series.amount === "100.0000000" && !series.muxedId
    );
    expect(monthly?.pattern).toBe("calendar_month");
    expect(monthly?.nextEstimates[0]).toEqual({ at: "2024-04-15T12:00:00Z", estimate: true });

    const weekly = result.series.find(
      (series) => series.recipientBase === SAMPLE_WEEKLY && series.assetIssuer === SAMPLE_ISSUER_A
    );
    expect(weekly?.pattern).toBe("weekly");
    expect(weekly?.skipped.map((item) => item.expectedAt)).toEqual(["2024-03-25T09:00:00Z"]);
    expect(weekly?.nextEstimates[0]?.at).toBe("2024-04-08T09:00:00Z");
    expect(weekly?.nextEstimates[0]?.estimate).toBe(true);

    const leap = result.series.find(
      (series) => series.recipientBase === SAMPLE_MONTHLY && series.amount === "50.0000000" && !series.muxedId
    );
    expect(leap?.pattern).toBe("calendar_month");
    expect(leap?.occurrences.map((item) => item.at)).toEqual([
      "2024-01-31T08:00:00Z",
      "2024-02-29T08:00:00Z",
      "2024-03-31T08:00:00Z"
    ]);
    expect(leap?.nextEstimates[0]?.at).toBe("2024-04-30T08:00:00Z");

    const oneOff = result.series.find((series) => series.recipientBase === SAMPLE_ONE_OFF);
    expect(oneOff?.pattern).toBe("one_off");
    expect(oneOff?.nextEstimates).toHaveLength(0);
  });

  it("covers non-leap February and a weekly payment inside the 12-hour UTC tolerance", () => {
    const result = analyzeExport(boundaryExport);
    const nonLeap = result.series.find((series) => series.recipientBase === WEEKLY && series.amount === "7.0000000");
    expect(nonLeap?.pattern).toBe("calendar_month");
    expect(nonLeap?.occurrences.map((item) => item.at)).toEqual([
      "2023-01-31T08:00:00Z",
      "2023-02-28T08:00:00Z",
      "2023-03-31T08:00:00Z"
    ]);

    const drifted = result.series.find(
      (series) => series.recipientBase === WEEKLY && series.amount === "25.0000000" && series.assetIssuer !== ""
    );
    const issuerA = result.series.filter(
      (series) => series.recipientBase === WEEKLY && series.amount === "25.0000000"
    );
    expect(issuerA.some((series) => series.pattern === "weekly")).toBe(true);
    expect(drifted).toBeTruthy();

    const leap = result.series.find((series) => series.recipientBase === MONTHLY && series.amount === "50.0000000");
    expect(leap?.pattern).toBe("calendar_month");
  });
});
