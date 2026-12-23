import { describe, expect, it } from "vitest";
import { runSignerReview } from "@/app/tools/signer-review/lib/signerReview";
import { validateSignerReviewInput } from "@/app/tools/signer-review/schema";
import { emptySignersJson, incompleteJson, incompleteWindow } from "@/tests/tools/signer-review/fixtures/incomplete.fixture";
import { unusedKey, normalJson, normalWindow } from "@/tests/tools/signer-review/fixtures/normal.fixture";

describe("runSignerReview", () => {
  it("returns a complete review for the normal fixture", () => {
    const validated = validateSignerReviewInput(normalJson, normalWindow.start, normalWindow.end);
    expect(validated.ok).toBe(true);
    if (!validated.ok) return;
    const result = runSignerReview(validated.input);
    expect(result.kind).toBe("complete");
    expect(result.joined.some((row) => row.key === unusedKey && row.evidence === "unobserved")).toBe(true);
  });

  it("distinguishes empty results from incomplete evidence", () => {
    const empty = validateSignerReviewInput(emptySignersJson, incompleteWindow.start, incompleteWindow.end);
    expect(empty.ok).toBe(true);
    if (!empty.ok) return;
    expect(runSignerReview(empty.input).kind).toBe("empty");

    const incomplete = validateSignerReviewInput(incompleteJson, incompleteWindow.start, incompleteWindow.end);
    expect(incomplete.ok).toBe(true);
    if (!incomplete.ok) return;
    const result = runSignerReview(incomplete.input);
    expect(result.kind).toBe("incomplete");
    expect(result.joined.every((row) => row.notes.some((note) => /removing/i.test(note)))).toBe(true);
  });
});
