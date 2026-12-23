import { describe, expect, it } from "vitest";
import { SAMPLE_EXPECTED, SAMPLE_JSON, SAMPLE_WINDOW } from "@/app/tools/signer-review/sample";
import { runSignerReview } from "@/app/tools/signer-review/lib/signerReview";
import { validateSignerReviewInput } from "@/app/tools/signer-review/schema";

describe("annotated sample", () => {
  it("matches the documented expected grouping", () => {
    const validated = validateSignerReviewInput(SAMPLE_JSON, SAMPLE_WINDOW.start, SAMPLE_WINDOW.end);
    expect(validated.ok).toBe(true);
    if (!validated.ok) return;
    const result = runSignerReview(validated.input);
    expect(result.kind).toBe(SAMPLE_EXPECTED.kind);
    expect(
      result.groups.map((group) => ({
        lastObservedDate: group.lastObservedDate,
        keys: group.findings.map((finding) => finding.key),
        accounts: group.findings.map((finding) => finding.account)
      }))
    ).toEqual(SAMPLE_EXPECTED.groups);
  });
});
