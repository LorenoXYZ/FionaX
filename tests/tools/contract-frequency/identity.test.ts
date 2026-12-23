import { describe, expect, it } from "vitest";
import { callKey, isContractId, isFunctionName, isLedgerId } from "@/app/tools/contract-frequency/lib/identity";
import { SAMPLE_CONTRACT_A, SAMPLE_CONTRACT_B } from "./fixtures/normal.fixture";
import { maxFunctionName } from "./fixtures/boundary.fixture";

describe("invocation identity", () => {
  it("keeps contract and function identity distinct", () => {
    expect(isContractId(SAMPLE_CONTRACT_A)).toBe(true);
    expect(callKey(SAMPLE_CONTRACT_A, "transfer")).not.toBe(callKey(SAMPLE_CONTRACT_B, "transfer"));
    expect(isFunctionName(maxFunctionName)).toBe(true);
    expect(isFunctionName(`${maxFunctionName}x`)).toBe(false);
    expect(isLedgerId("1001")).toBe(true);
    expect(isLedgerId("01001")).toBe(false);
  });
});
