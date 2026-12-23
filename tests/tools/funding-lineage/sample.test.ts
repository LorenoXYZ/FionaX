import { describe, expect, it } from "vitest";
import { copy } from "@/app/tools/funding-lineage/copy";
import { loadAnnotatedSample, sampleExpected } from "@/app/tools/funding-lineage/lib/sample";
import { runFundingLineage } from "@/app/tools/funding-lineage/lib/fundingLineage";
import { validateFundingLineageInput } from "@/app/tools/funding-lineage/schema";

describe("annotated sample", () => {
  it("loads a replaceable sample whose expected path matches the documented result", () => {
    const sample = loadAnnotatedSample();
    const result = runFundingLineage(
      validateFundingLineageInput({ raw: sample.raw, account: sample.account, network: sample.network })
    );
    expect(result.earliestPath?.steps.map((step) => step.funder)).toEqual(sampleExpected.earliestFunders);
    expect(copy.expectedSample).toMatch(/ACCOUNT_B/);
    expect(sample.raw).toContain("new incarnation");
  });
});
