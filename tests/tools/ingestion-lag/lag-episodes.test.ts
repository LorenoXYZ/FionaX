import { describe, expect, it } from "vitest";
import { validateIngestionLagInput } from "@/app/tools/ingestion-lag/schema";
import { runIngestionLag } from "@/app/tools/ingestion-lag/lib/ingestionLag";
import { normalFixture } from "./fixtures/normal.fixture";
import { boundaryFixture } from "./fixtures/boundary.fixture";
import { incompleteFixture } from "./fixtures/incomplete.fixture";
function run(raw: string) { const result = validateIngestionLagInput(raw); if (!result.ok) throw new Error(result.error.message); return runIngestionLag(result.input); }
describe("signed lag and episodes", () => {
  it("finds the stale sample episode and provider ahead case in the annotated sample", () => {
    const result = run(normalFixture);
    expect(result.kind).toBe("complete");
    expect(result.pairs.map((pair) => pair.lag)).toEqual([1n, 5n, 6n, -2n]);
    expect(result.episodes).toMatchObject([{ network: "testnet", samples: 2, durationSeconds: 30, peakAbsoluteLag: 6n }]);
  });
  it("includes the exact max-gap boundary in one episode", () => {
    const result = run(boundaryFixture);
    expect(result.episodes).toMatchObject([{ samples: 2, durationSeconds: 30 }]);
  });
  it("does not extrapolate a breach across a long gap", () => {
    const input = JSON.parse(boundaryFixture);
    input.horizon[1].observed_at = "2026-01-01T00:02:00Z";
    input.tip[1].observed_at = "2026-01-01T00:02:10Z";
    const result = run(JSON.stringify(input));
    expect(result.episodes.map((episode) => episode.durationSeconds)).toEqual([0, 0]);
  });
  it("counts a provider-ahead breach by absolute lag and breaks at an unmatched row", () => {
    const input = JSON.parse(boundaryFixture);
    input.tip[0].ledger = "900719925474099312340";
    input.horizon.splice(1, 0, { network: "testnet", observed_at: "2026-01-01T00:00:20Z", history_latest_ledger: "900719925474099312345" });
    const result = run(JSON.stringify(input));
    expect(result.pairs[0].lag).toBe(-5n);
    expect(result.kind).toBe("incomplete");
    expect(result.episodes.map((episode) => episode.durationSeconds)).toEqual([0, 0]);
  });
  it("marks missing counterparts incomplete and stops consecutive evidence", () => {
    const result = run(incompleteFixture);
    expect(result.kind).toBe("incomplete");
    expect(result.unmatchedHorizon[0].row).toBe(2);
    expect(result.episodes[0].durationSeconds).toBe(0);
  });
  it("distinguishes empty results and incomplete evidence", () => {
    const input = JSON.parse(normalFixture);
    input.horizon = []; input.tip = [];
    expect(run(JSON.stringify(input)).kind).toBe("empty");
    input.horizon = JSON.parse(normalFixture).horizon;
    expect(run(JSON.stringify(input)).kind).toBe("incomplete");
  });
});
