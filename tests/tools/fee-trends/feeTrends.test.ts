import { describe, expect, it } from "vitest";
import { runFeeTrends } from "@/app/tools/fee-trends/lib/feeTrends";
import { emptySnapshotsJson } from "./fixtures/boundary.fixture";
import { missingLedgerJson, negativeFeeJson } from "./fixtures/malformed.fixture";
import { normalJson } from "./fixtures/normal.fixture";

describe("runFeeTrends", () => {
  it("runs fully offline", () => {
    const original = globalThis.fetch;
    globalThis.fetch = (() => {
      throw new Error("network disabled");
    }) as typeof fetch;
    try {
      const result = runFeeTrends({ raw: normalJson, intervalFrom: "", intervalTo: "" });
      expect(result.outcome).toBe("complete");
    } finally {
      globalThis.fetch = original;
    }
  });

  it("returns an empty result when the interval matches nothing", () => {
    const result = runFeeTrends({
      raw: normalJson,
      intervalFrom: "2027-01-01T00:00:00Z",
      intervalTo: "2027-01-02T00:00:00Z"
    });
    expect(result.outcome).toBe("empty");
    expect(result.samples).toHaveLength(0);
  });

  it("returns an empty result for an empty snapshots array", () => {
    const result = runFeeTrends({ raw: emptySnapshotsJson, intervalFrom: "", intervalTo: "" });
    expect(result.outcome).toBe("empty");
  });

  it("throws malformed errors with row references", () => {
    expect(() => runFeeTrends({ raw: missingLedgerJson, intervalFrom: "", intervalTo: "" })).toThrow(/snapshots\[0\]\.last_ledger/);
    expect(() => runFeeTrends({ raw: negativeFeeJson, intervalFrom: "", intervalTo: "" })).toThrow(/snapshots\[0\]\.fee_charged\.p50/);
  });
});
