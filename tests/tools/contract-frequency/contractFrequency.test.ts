import { describe, expect, it } from "vitest";
import { runContractFrequency } from "@/app/tools/contract-frequency/lib/contractFrequency";
import { emptyExport } from "./fixtures/boundary.fixture";
import { truncatedExport } from "./fixtures/incomplete.fixture";
import { notJson } from "./fixtures/malformed.fixture";
import { normalExport } from "./fixtures/normal.fixture";

describe("runContractFrequency", () => {
  it("returns a complete sample result offline", () => {
    const outcome = runContractFrequency(normalExport);
    expect(outcome.ok).toBe(true);
    if (outcome.ok) {
      expect(outcome.result.counts.rows.length).toBeGreaterThan(0);
      expect(outcome.result.walk.nodes.length).toBeGreaterThan(0);
    }
  });

  it("distinguishes an empty result from invalid input and incomplete evidence", () => {
    const empty = runContractFrequency(emptyExport);
    const invalid = runContractFrequency(notJson);
    const incomplete = runContractFrequency(truncatedExport);
    expect(empty.ok && empty.result.empty).toBe(true);
    expect(invalid.ok).toBe(false);
    expect(incomplete.ok && incomplete.result.incomplete && !incomplete.result.empty).toBe(true);
  });
});
