import { copy } from "./copy";
import { containsSecretSeed } from "./lib/secret-guard";
import { MAX_INPUT_CHARS } from "./lib/limits";
import { CalendarFailure, issue } from "./lib/paymentCalendar.errors";
import type { PaymentCalendarInput } from "./types";

/**
 * Bound the paste and reject secret keys before JSON parsing.
 * Parsing happens only after those checks succeed.
 */
export function validatePaymentCalendarInput(raw: string): PaymentCalendarInput {
  if (raw.length > MAX_INPUT_CHARS) {
    throw new CalendarFailure("too_large", copy.errors.too_large, [
      issue("too_large", `Input is ${raw.length} characters; the limit is ${MAX_INPUT_CHARS}.`, undefined, "export")
    ]);
  }
  if (containsSecretSeed(raw)) {
    throw new CalendarFailure("secret_rejected", copy.errors.secret_rejected, [
      issue("secret_rejected", "A secret seed shape was found. The seed is not echoed.", undefined, "export")
    ]);
  }
  if (!raw.trim()) {
    throw new CalendarFailure("invalid_input", copy.errors.invalid_input, [
      issue("invalid_input", "Paste a Horizon payment export or load the sample.", undefined, "export")
    ]);
  }
  return { raw };
}

export function parseExportJson(raw: string): unknown {
  try {
    return JSON.parse(raw) as unknown;
  } catch {
    throw new CalendarFailure("malformed_json", copy.errors.malformed_json, [
      issue("malformed_json", "JSON.parse failed. Check braces, commas, and quoted strings.", undefined, "export")
    ]);
  }
}
