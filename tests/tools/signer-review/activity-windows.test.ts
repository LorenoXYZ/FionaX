import { describe, expect, it } from "vitest";
import { SAMPLE_EXPECTED } from "@/app/tools/signer-review/sample";
import { runSignerReview } from "@/app/tools/signer-review/lib/signerReview";
import { validateSignerReviewInput } from "@/app/tools/signer-review/schema";
import { accountA, accountB, activeKey, hashKey, normalJson, normalWindow, sharedKey, unusedKey } from "@/tests/tools/signer-review/fixtures/normal.fixture";

describe("activity windows", () => {
  it("groups the annotated sample by last observed use and keeps coverage dates", () => {
    const validated = validateSignerReviewInput(normalJson, normalWindow.start, normalWindow.end);
    expect(validated.ok).toBe(true);
    if (!validated.ok) return;
    const result = runSignerReview(validated.input);
    expect(result.kind).toBe(SAMPLE_EXPECTED.kind);
    expect(result.network).toBe(SAMPLE_EXPECTED.network);
    expect(result.coverage.start).toBe(SAMPLE_EXPECTED.coverageStart);
    expect(result.coverage.end).toBe(SAMPLE_EXPECTED.coverageEnd);
    expect(result.groups.map((group) => group.lastObservedDate)).toEqual(SAMPLE_EXPECTED.groups.map((group) => group.lastObservedDate));
    expect(result.groups[0].findings.map((finding) => finding.key)).toEqual([activeKey]);
    expect(result.groups[1].findings.map((finding) => `${finding.account}:${finding.key}`)).toEqual([`${accountA}:${sharedKey}`]);
    expect(result.groups[2].findings.map((finding) => `${finding.account}:${finding.key}`)).toEqual([`${accountB}:${sharedKey}`]);
    expect(result.groups[4].findings.map((finding) => finding.key).sort()).toEqual([hashKey, unusedKey].sort());
    for (const group of result.groups) {
      expect(group.coverageStart).toBe(SAMPLE_EXPECTED.coverageStart);
      expect(group.coverageEnd).toBe(SAMPLE_EXPECTED.coverageEnd);
      for (const finding of group.findings) {
        expect(finding.coverageStart).toBe(SAMPLE_EXPECTED.coverageStart);
        expect(finding.coverageEnd).toBe(SAMPLE_EXPECTED.coverageEnd);
      }
    }
    expect(result.notes.join(" ")).not.toMatch(/remove this signer|recommend removing/i);
  });
});
