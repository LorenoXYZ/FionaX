import { describe, expect, it } from "vitest";
import { validateFeeTrendsInput } from "@/app/tools/fee-trends/schema";
import { MAX_CHARACTERS } from "@/app/tools/fee-trends/lib/input-bounds";
import { normalJson } from "./fixtures/normal.fixture";
import { invalidJson, secretJson, unsupportedRootJson } from "./fixtures/malformed.fixture";
import { emptySnapshotsJson } from "./fixtures/boundary.fixture";

describe("validateFeeTrendsInput", () => {
  it("rejects a secret key before any other check and does not echo it", () => {
    const result = validateFeeTrendsInput(secretJson);
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error.code).toBe("secret_key");
    expect(result.error.message.includes(secretJson)).toBe(false);
  });

  it("rejects empty input", () => {
    const result = validateFeeTrendsInput("  ");
    expect(result.ok).toBe(false);
  });

  it("rejects oversized input before parsing", () => {
    const result = validateFeeTrendsInput("x".repeat(MAX_CHARACTERS + 1));
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error.code).toBe("too_large");
  });

  it("rejects malformed JSON", () => {
    const result = validateFeeTrendsInput(invalidJson);
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error.code).toBe("malformed_data");
  });

  it("accepts the annotated sample object", () => {
    const result = validateFeeTrendsInput(normalJson);
    expect(result.ok).toBe(true);
  });

  it("accepts an empty snapshots array as a supported empty variant", () => {
    const result = validateFeeTrendsInput(emptySnapshotsJson);
    expect(result.ok).toBe(true);
  });

  it("rejects an unsupported root object", () => {
    const result = validateFeeTrendsInput(unsupportedRootJson);
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error.code).toBe("unsupported_variant");
  });
});
