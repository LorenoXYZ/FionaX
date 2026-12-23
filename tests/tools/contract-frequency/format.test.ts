import { describe, expect, it } from "vitest";
import { formatCount, formatEffect, formatLedger, formatPath, shortContract } from "@/app/tools/contract-frequency/lib/format";
import { copy } from "@/app/tools/contract-frequency/copy";
import { SAMPLE_CONTRACT_A } from "./fixtures/normal.fixture";

describe("frequency formatting", () => {
  it("shortens contract IDs without changing count digits", () => {
    expect(shortContract(SAMPLE_CONTRACT_A)).toBe("CAAQ…C526");
    expect(formatCount(3)).toBe("3");
  });

  it("formats the root path and a ledger string exactly", () => {
    expect(formatPath([])).toBe(copy.rootPath);
    expect(formatLedger("9223372036854775807")).toBe("9223372036854775807");
    expect(formatEffect("failed")).toBe(copy.effects.failed);
    expect(formatEffect(null)).toBe(copy.unknownEffect);
  });
});
