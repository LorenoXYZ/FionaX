import { describe, expect, it } from "vitest";
import { amountToStroops } from "@/app/tools/payment-calendar/lib/amount";
import { groupPaymentSeries } from "@/app/tools/payment-calendar/lib/payment-series";
import { normalizePaymentRecord } from "@/app/tools/payment-calendar/lib/record-normalize";
import { analyzeExport } from "@/app/tools/payment-calendar/lib/paymentCalendar";
import { ISSUER_A, ISSUER_B, MONTHLY, MUXED, MUXED_ID, WEEKLY, paymentRecord } from "./fixtures/keys.fixture";
import { compactNormalExport } from "./fixtures/normal.fixture";
import { boundaryExport } from "./fixtures/boundary.fixture";

function normalizeAll(records: Record<string, unknown>[]) {
  return records.map((record, index) => {
    const outcome = normalizePaymentRecord(record, index + 1);
    if (!outcome.payment) throw new Error(`row ${index + 1} failed`);
    return outcome.payment;
  });
}

describe("payment series grouping", () => {
  it("groups by recipient, muxed ID, asset issuer, and exact amount", () => {
    const result = analyzeExport(boundaryExport);
    const keys = result.series.map((series) => ({
      recipient: series.recipientBase,
      muxedId: series.muxedId ?? null,
      issuer: series.assetIssuer,
      amount: series.amountStroops.toString()
    }));

    expect(keys).toEqual(
      expect.arrayContaining([
        { recipient: MONTHLY, muxedId: null, issuer: "", amount: amountToStroops("50.0000000")!.toString() },
        { recipient: MONTHLY, muxedId: MUXED_ID, issuer: "", amount: amountToStroops("10.0000000")!.toString() },
        { recipient: WEEKLY, muxedId: null, issuer: ISSUER_A, amount: amountToStroops("25.0000000")!.toString() },
        { recipient: WEEKLY, muxedId: null, issuer: ISSUER_B, amount: amountToStroops("25.0000000")!.toString() }
      ])
    );
    expect(result.series.find((series) => series.muxedId === MUXED_ID)?.recipient).toBe(MUXED);
  });

  it("keeps the first duplicate row and excludes the later copy", () => {
    const first = paymentRecord({ id: "9", created_at: "2024-03-04T09:00:00Z", to: WEEKLY, amount: "25.0000000" });
    const duplicate = paymentRecord({ id: "9", created_at: "2024-03-04T09:00:00Z", to: WEEKLY, amount: "25.0000000" });
    const grouped = groupPaymentSeries(normalizeAll([first, duplicate]));
    expect(grouped.payments).toHaveLength(1);
    expect(grouped.exclusions[0]?.reason).toContain("Duplicate of operation 9");
  });

  it("preserves exact stroops and quoted paging tokens", () => {
    const payment = normalizePaymentRecord(
      paymentRecord({ id: "9223372036854775807", created_at: "2024-01-15T12:00:00Z", to: MONTHLY, amount: "1.0000001" }),
      1
    ).payment;
    expect(payment?.id).toBe("9223372036854775807");
    expect(payment?.amountStroops).toBe(10000001n);
  });

  it("normalizes the compact successful sample payments", () => {
    const result = analyzeExport(compactNormalExport);
    expect(result.payments.length).toBe(8);
    expect(result.exclusions).toHaveLength(0);
  });
});
