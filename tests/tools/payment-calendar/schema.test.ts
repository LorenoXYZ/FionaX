import { describe, expect, it } from "vitest";
import { Keypair } from "@stellar/stellar-sdk";
import { validatePaymentCalendarInput } from "@/app/tools/payment-calendar/schema";
import { MAX_INPUT_CHARS } from "@/app/tools/payment-calendar/lib/limits";
import { CalendarFailure } from "@/app/tools/payment-calendar/lib/paymentCalendar.errors";
import { malformedJson, missingRecordsExport } from "./fixtures/malformed.fixture";
import { analyzeExport } from "@/app/tools/payment-calendar/lib/paymentCalendar";
import { SAMPLE_EXPORT } from "@/app/tools/payment-calendar/lib/sample-export";

describe("payment calendar schema", () => {
  it("rejects empty input", () => {
    expect(() => validatePaymentCalendarInput("  ")).toThrow(CalendarFailure);
  });

  it("rejects oversized input before parsing", () => {
    expect(() => validatePaymentCalendarInput("x".repeat(MAX_INPUT_CHARS + 1))).toThrow(/200,000|exceeds/);
  });

  it("rejects a secret seed without echoing it", () => {
    const secret = Keypair.fromRawEd25519Seed(Buffer.alloc(32, 9)).secret();
    try {
      validatePaymentCalendarInput(`{"seed":"${secret}"}`);
      throw new Error("expected rejection");
    } catch (error) {
      expect(error).toBeInstanceOf(CalendarFailure);
      expect((error as CalendarFailure).code).toBe("secret_rejected");
      expect((error as CalendarFailure).message).not.toContain(secret);
    }
  });

  it("rejects malformed JSON and missing records", () => {
    expect(() => analyzeExport(malformedJson)).toThrow(CalendarFailure);
    expect(() => analyzeExport(missingRecordsExport)).toThrow(CalendarFailure);
  });

  it("accepts the annotated sample", () => {
    expect(validatePaymentCalendarInput(SAMPLE_EXPORT).raw).toContain("testnet");
  });
});
