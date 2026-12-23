import { Keypair } from "@stellar/stellar-sdk";
import { describe, expect, it } from "vitest";
import { MAX_CHARACTERS } from "@/app/tools/signer-review/lib/limits";
import { validateSignerReviewInput } from "@/app/tools/signer-review/schema";
import { boundaryJson, boundaryWindow } from "@/tests/tools/signer-review/fixtures/boundary.fixture";
import { emptySignersJson, incompleteJson, incompleteWindow } from "@/tests/tools/signer-review/fixtures/incomplete.fixture";
import { malformedJson, malformedRowJson, unsupportedRootJson } from "@/tests/tools/signer-review/fixtures/malformed.fixture";
import { normalJson, normalWindow } from "@/tests/tools/signer-review/fixtures/normal.fixture";

describe("validateSignerReviewInput", () => {
  it("accepts the normal and boundary fixtures", () => {
    expect(validateSignerReviewInput(normalJson, normalWindow.start, normalWindow.end).ok).toBe(true);
    expect(validateSignerReviewInput(boundaryJson, boundaryWindow.start, boundaryWindow.end).ok).toBe(true);
  });

  it("rejects malformed JSON and row fields with path references", () => {
    const json = validateSignerReviewInput(malformedJson, normalWindow.start, normalWindow.end);
    expect(json.ok).toBe(false);
    if (json.ok) return;
    expect(json.error.code).toBe("malformed_data");
    expect(json.error.issues[0].path).toBe("$");

    const rows = validateSignerReviewInput(malformedRowJson, normalWindow.start, normalWindow.end);
    expect(rows.ok).toBe(false);
    if (rows.ok) return;
    expect(rows.error.issues.some((issue) => issue.path === "signers[0].key")).toBe(true);
    expect(rows.error.issues.some((issue) => issue.path.startsWith("signers[1]"))).toBe(true);
  });

  it("rejects unsupported roots, oversized pastes, and secret seeds before use", () => {
    expect(validateSignerReviewInput(unsupportedRootJson, normalWindow.start, normalWindow.end)).toMatchObject({
      ok: false,
      error: { code: "unsupported_variant" }
    });
    expect(validateSignerReviewInput("x".repeat(MAX_CHARACTERS + 1), normalWindow.start, normalWindow.end)).toMatchObject({
      ok: false,
      error: { code: "too_large" }
    });
    const secret = Keypair.fromRawEd25519Seed(Buffer.alloc(32, 9)).secret();
    const rejected = validateSignerReviewInput(`${normalJson}\n${secret}`, normalWindow.start, normalWindow.end);
    expect(rejected.ok).toBe(false);
    if (rejected.ok) return;
    expect(rejected.error.code).toBe("invalid_input");
    expect(JSON.stringify(rejected.error)).not.toContain(secret);
  });

  it("keeps incomplete evidence distinct from invalid input", () => {
    const incomplete = validateSignerReviewInput(incompleteJson, incompleteWindow.start, incompleteWindow.end);
    expect(incomplete.ok).toBe(true);
    if (!incomplete.ok) return;
    expect(incomplete.input.incompleteReasons.length).toBeGreaterThan(0);
    expect(validateSignerReviewInput(emptySignersJson, incompleteWindow.start, incompleteWindow.end).ok).toBe(true);
  });
});
