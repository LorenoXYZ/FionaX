import { expect, it, vi } from "vitest";
import { validateIngestionLagInput } from "@/app/tools/ingestion-lag/schema";
import { runIngestionLag } from "@/app/tools/ingestion-lag/lib/ingestionLag";
import { incompleteFixture } from "./fixtures/incomplete.fixture";
it("links incomplete output to original row identity", () => {
  const parsed = validateIngestionLagInput(incompleteFixture);
  if (!parsed.ok) throw new Error(parsed.error.message);
  const result = runIngestionLag(parsed.input);
  expect(result.pairs[0].horizon.row).toBe(1);
  expect(result.pairs[0].tip.row).toBe(1);
  expect(result.unmatchedHorizon[0].row).toBe(2);
});
it("compares the sample without network access", () => {
  vi.stubGlobal("fetch", () => { throw new Error("network disabled"); });
  try {
    const parsed = validateIngestionLagInput(JSON.stringify({
      tolerance_seconds: 0, max_gap_seconds: 60, threshold_ledgers: "1",
      horizon: [{ network: "testnet", observed_at: "2026-01-01T00:00:00Z", history_latest_ledger: "10" }],
      tip: [{ network: "testnet", observed_at: "2026-01-01T00:00:00Z", ledger: "11" }]
    }));
    if (!parsed.ok) throw new Error(parsed.error.message);
    expect(runIngestionLag(parsed.input).pairs[0].lag).toBe(1n);
  } finally { vi.unstubAllGlobals(); }
});
