import { describe, expect, it } from "vitest";
import { excludeRepeatedLedgers, normalizeFeeSamples } from "@/app/tools/fee-trends/lib/fee-samples";
import { normalSnapshots } from "./fixtures/normal.fixture";
import { repeatedLedgerSnapshots } from "./fixtures/boundary.fixture";
import { sparseSnapshots } from "./fixtures/incomplete.fixture";

describe("normalizeFeeSamples", () => {
  it("keeps charged fees and maximum bids separate", () => {
    const result = normalizeFeeSamples(normalSnapshots);
    expect(result.errors).toEqual([]);
    expect(result.samples).toHaveLength(2);
    expect(result.samples[0]?.feeCharged?.percentiles.p50).toBe(100n);
    expect(result.samples[0]?.maxFee?.percentiles.p50).toBe(250n);
    expect(result.samples[0]?.feeCharged?.percentiles.p50).not.toBe(result.samples[0]?.maxFee?.percentiles.p50);
  });

  it("preserves ledger identity as an exact string", () => {
    const result = normalizeFeeSamples([{ ...normalSnapshots[0], last_ledger: 1000 }]);
    expect(result.samples[0]?.lastLedger).toBe("1000");
  });

  it("accepts a nested Horizon fee_stats body and the max_bid alias", () => {
    const result = normalizeFeeSamples([
      {
        observed_at: "2026-03-01T00:00:00Z",
        fee_stats: {
          last_ledger: "1000",
          fee_charged: { p50: "100" },
          max_bid: { p50: "250" }
        }
      }
    ]);
    expect(result.errors).toEqual([]);
    expect(result.samples[0]?.maxFee?.percentiles.p50).toBe(250n);
  });

  it("records sparse percentile gaps as incomplete fields", () => {
    const result = normalizeFeeSamples(sparseSnapshots);
    expect(result.errors).toEqual([]);
    expect(result.samples[0]?.incompleteFields).toContain("snapshots[0].fee_charged.p99");
    expect(result.samples[1]?.incompleteFields).toContain("snapshots[1].max_fee");
  });

  it("rejects a malformed fee with a field reference", () => {
    const result = normalizeFeeSamples([
      {
        observed_at: "2026-03-01T00:00:00Z",
        last_ledger: "1000",
        fee_charged: { p50: "nope" },
        max_fee: { p50: "100" }
      }
    ]);
    expect(result.errors[0]).toContain("snapshots[0].fee_charged.p50");
  });
});

describe("excludeRepeatedLedgers", () => {
  it("keeps the first snapshot for a repeated ledger", () => {
    const normalized = normalizeFeeSamples(repeatedLedgerSnapshots);
    const deduped = excludeRepeatedLedgers(normalized.samples);
    expect(deduped.kept.map((sample) => sample.lastLedger)).toEqual(["10", "20"]);
    expect(deduped.exclusions).toHaveLength(1);
    expect(deduped.exclusions[0]?.reason).toBe("repeated_ledger");
    expect(deduped.kept[0]?.feeCharged?.percentiles.p50).toBe(0n);
  });
});
