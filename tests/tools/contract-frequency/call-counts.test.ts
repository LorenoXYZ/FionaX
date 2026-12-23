import { describe, expect, it } from "vitest";
import { analyzeInvocations } from "@/app/tools/contract-frequency/lib/contractFrequency";
import { SAMPLE_EXPECTED, sampleRow } from "@/app/tools/contract-frequency/lib/sample";
import { normalExport, SAMPLE_CONTRACT_A, SAMPLE_CONTRACT_B, SAMPLE_CONTRACT_C } from "./fixtures/normal.fixture";
import { recursiveExport, truncatedExport, twoContractsSameFunction } from "./fixtures/incomplete.fixture";

describe("call counts", () => {
  it("matches the annotated sample, including recursion and split effects", () => {
    const result = analyzeInvocations(normalExport);
    expect(result.network).toBe(SAMPLE_EXPECTED.network);
    expect(result.empty).toBe(false);
    expect(result.incomplete).toBe(false);
    for (const expected of SAMPLE_EXPECTED.rows) {
      const row = sampleRow(result, expected.contractId, expected.functionName);
      expect(row).toMatchObject(expected);
    }
    const swap = sampleRow(result, SAMPLE_CONTRACT_B, "swap");
    expect(swap?.sources.some((source) => source.parentPath.length === 1 && source.depth === 1)).toBe(true);
  });

  it("counts the same function on two contracts as separate rows", () => {
    const result = analyzeInvocations(twoContractsSameFunction);
    const router = sampleRow(result, SAMPLE_CONTRACT_B, "transfer");
    const vault = sampleRow(result, SAMPLE_CONTRACT_A, "transfer");
    expect(router?.committedDirect).toBe(1);
    expect(vault?.committedNested).toBe(1);
    expect(result.counts.rows).toHaveLength(2);
  });

  it("counts recursion as a nested attempt and keeps the source invocation", () => {
    const result = analyzeInvocations(recursiveExport);
    const swap = sampleRow(result, SAMPLE_CONTRACT_B, "swap");
    expect(swap?.attemptDirect).toBe(1);
    expect(swap?.attemptNested).toBe(1);
    expect(swap?.committedDirect).toBe(0);
    expect(swap?.sources[1]?.invocationId).toBe("recursive");
    expect(swap?.sources[1]?.parentPath).toEqual([{ contractId: SAMPLE_CONTRACT_B, functionName: "swap" }]);
  });

  it("does not count children hidden under a truncated subtree", () => {
    const result = analyzeInvocations(truncatedExport);
    expect(sampleRow(result, SAMPLE_CONTRACT_B, "swap")?.committedDirect).toBe(1);
    expect(sampleRow(result, SAMPLE_CONTRACT_A, "transfer")).toBeUndefined();
    expect(result.incomplete).toBe(true);
  });

  it("keeps mint.transfer separate from vault.transfer in the sample", () => {
    const result = analyzeInvocations(normalExport);
    expect(sampleRow(result, SAMPLE_CONTRACT_C, "transfer")?.attemptNested).toBe(1);
    expect(sampleRow(result, SAMPLE_CONTRACT_A, "transfer")?.attemptNested).toBe(1);
  });
});
