import { describe, expect, it } from "vitest";
import { MAX_CHARACTERS } from "@/app/tools/token-event-ledger/lib/input-bounds";
import { validateTokenEventLedgerInput } from "@/app/tools/token-event-ledger/schema";
import { emptyEventsJson } from "./fixtures/boundary.fixture";
import { invalidJson, secretJson, unsupportedRootJson } from "./fixtures/malformed.fixture";
import { normalJson } from "./fixtures/normal.fixture";

describe("validateTokenEventLedgerInput", () => {
  it("rejects a secret key before any other check and does not echo it", () => {
    const result = validateTokenEventLedgerInput(secretJson);
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error.code).toBe("secret_key");
    expect(result.error.message.includes(secretJson)).toBe(false);
  });

  it("rejects empty input", () => {
    const result = validateTokenEventLedgerInput("  ");
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error.code).toBe("invalid_input");
  });

  it("rejects oversized input before parsing", () => {
    const result = validateTokenEventLedgerInput("x".repeat(MAX_CHARACTERS + 1));
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error.code).toBe("too_large");
  });

  it("rejects malformed JSON", () => {
    const result = validateTokenEventLedgerInput(invalidJson);
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error.code).toBe("malformed_data");
  });

  it("accepts the annotated sample object", () => {
    const result = validateTokenEventLedgerInput(normalJson);
    expect(result.ok).toBe(true);
  });

  it("accepts an empty events array as a supported empty variant", () => {
    const result = validateTokenEventLedgerInput(emptyEventsJson);
    expect(result.ok).toBe(true);
  });

  it("accepts a records array", () => {
    const result = validateTokenEventLedgerInput(JSON.stringify({ records: [] }));
    expect(result.ok).toBe(true);
  });

  it("rejects an unsupported root object", () => {
    const result = validateTokenEventLedgerInput(unsupportedRootJson);
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error.code).toBe("unsupported_variant");
  });
});
