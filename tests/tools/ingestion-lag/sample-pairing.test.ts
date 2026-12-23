import { describe, expect, it } from "vitest";
import { validateIngestionLagInput } from "@/app/tools/ingestion-lag/schema";
import { pairSamples } from "@/app/tools/ingestion-lag/lib/sample-pairing";
import { boundaryFixture } from "./fixtures/boundary.fixture";
import { normalFixture } from "./fixtures/normal.fixture";
function parse(raw: string) { const result = validateIngestionLagInput(raw); if (!result.ok) throw new Error(result.error.message); return result.input; }
describe("sample pairing", () => {
  it("pairs by exact network and retains large ledger integers at tolerance boundary", () => {
    const matched = pairSamples(parse(boundaryFixture));
    expect(matched.pairs.map((pair) => pair.lag)).toEqual([4n, 4n]);
    expect(matched.pairs.map((pair) => pair.skewSeconds)).toEqual([10, 10]);
  });
  it("leaves observations unmatched past the tolerance, without cross-network pairing", () => {
    const input = JSON.parse(normalFixture);
    input.tip[0].network = "pubnet";
    input.tip[2].observed_at = "2026-01-01T00:05:00Z";
    const matched = pairSamples(parse(JSON.stringify(input)));
    expect(matched.unmatchedHorizon.map((row) => row.row)).toEqual([1, 3]);
    expect(matched.unmatchedTip.map((row) => row.row)).toEqual([1, 3]);
    expect(matched.pairs).toHaveLength(2);
  });
  it("maximizes count before minimizing skew and does not reuse a tip", () => {
    const input = JSON.parse(boundaryFixture);
    input.horizon[1].observed_at = "2026-01-01T00:00:11Z";
    input.tip = [input.tip[0]];
    const matched = pairSamples(parse(JSON.stringify(input)));
    expect(matched.pairs).toHaveLength(1);
    expect(matched.pairs[0].horizon.row).toBe(2);
    expect(matched.unmatchedHorizon[0].row).toBe(1);
  });
});
