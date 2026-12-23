import { describe, expect, it } from "vitest";
import { extractEnvelope } from "@/app/tools/holder-concentration/lib/envelope";
import { rankHolders } from "@/app/tools/holder-concentration/lib/holder-ranking";
import { formatSharePercent } from "@/app/tools/holder-concentration/lib/format";
import { buildShareCurve, sortHoldersDeterministically } from "@/app/tools/holder-concentration/lib/share-curve";
import { SAMPLE_HOLDER_A, SAMPLE_HOLDER_B, SAMPLE_HOLDER_C } from "@/app/tools/holder-concentration/lib/sample";
import { tieSnapshot, zeroSupplySnapshot } from "@/tests/tools/holder-concentration/fixtures/boundary.fixture";
import { incompleteHorizonPage } from "@/tests/tools/holder-concentration/fixtures/incomplete.fixture";
import { normalExpected, normalSnapshot } from "@/tests/tools/holder-concentration/fixtures/normal.fixture";

function rankedHolders(value: unknown) {
  const extracted = extractEnvelope(value);
  if (!extracted.ok) throw new Error(extracted.message);
  const ranked = rankHolders(extracted.envelope);
  if (!ranked.ok) throw new Error("ranking failed");
  return ranked.ranking.holders;
}

describe("share curve", () => {
  it("computes exact top-N shares and cumulative percentages for the sample", () => {
    const curve = buildShareCurve(rankedHolders(normalSnapshot), 2);
    expect(curve.observedTotalStroops).toBe(normalExpected.observedTotal);
    expect(curve.rows).toHaveLength(2);
    expect(curve.rows[0]?.accountId).toBe(normalExpected.top1Account);
    expect(formatSharePercent(curve.rows[0]!.shareNumerator, curve.rows[0]!.shareDenominator)).toBe("40.0000%");
    expect(formatSharePercent(curve.rows[1]!.cumulativeStroops, curve.rows[1]!.shareDenominator)).toBe("70.0000%");
    expect(curve.topNStroops).toBe(700_000_000n);
    expect(curve.remainderStroops).toBe(300_000_000n);
  });

  it("breaks equal-balance ties by account ID", () => {
    const holders = rankedHolders(tieSnapshot);
    const sorted = sortHoldersDeterministically(holders);
    expect(sorted[0]?.accountId).toBe(SAMPLE_HOLDER_B < SAMPLE_HOLDER_C ? SAMPLE_HOLDER_B : SAMPLE_HOLDER_C);
    expect(sorted[1]?.accountId).toBe(SAMPLE_HOLDER_B < SAMPLE_HOLDER_C ? SAMPLE_HOLDER_C : SAMPLE_HOLDER_B);
    expect(sorted[2]?.accountId).toBe(SAMPLE_HOLDER_A);
    const curve = buildShareCurve(holders, 2);
    expect(curve.rows[0]?.balanceStroops).toBe(curve.rows[1]?.balanceStroops);
    expect(curve.observedTotalStroops).toBe(200_000_001n);
  });

  it("does not divide when observed supply is zero", () => {
    const curve = buildShareCurve(rankedHolders(zeroSupplySnapshot), 5);
    expect(curve.zeroSupply).toBe(true);
    expect(curve.observedTotalStroops).toBe(0n);
    expect(formatSharePercent(0n, 0n)).toBe("undefined");
  });

  it("uses observed balances only on an incomplete page", () => {
    const curve = buildShareCurve(rankedHolders(incompleteHorizonPage), 5);
    expect(curve.observedTotalStroops).toBe(100_000_000n);
    expect(formatSharePercent(curve.rows[0]!.shareNumerator, curve.observedTotalStroops)).toBe("80.0000%");
  });
});
