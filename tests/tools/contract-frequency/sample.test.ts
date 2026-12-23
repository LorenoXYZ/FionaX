import { describe, expect, it } from "vitest";
import { SAMPLE_EXPECTED, SAMPLE_INPUT, sampleRow } from "@/app/tools/contract-frequency/lib/sample";
import { analyzeInvocations } from "@/app/tools/contract-frequency/lib/contractFrequency";
import { copy } from "@/app/tools/contract-frequency/copy";

describe("annotated sample", () => {
  it("documents expected counts that match the explorer", () => {
    const result = analyzeInvocations(SAMPLE_INPUT);
    expect(copy.expectedBody.length).toBeGreaterThan(20);
    for (const expected of SAMPLE_EXPECTED.rows) {
      expect(sampleRow(result, expected.contractId, expected.functionName)).toMatchObject(expected);
    }
  });
});
