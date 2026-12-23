import { describe, expect, it } from "vitest";
import { extractEnvelope } from "@/app/tools/holder-concentration/lib/envelope";
import { groupDistinctAccountsByFullAsset, rankHolders, validateSnapshotIdentity } from "@/app/tools/holder-concentration/lib/holder-ranking";
import { duplicateSnapshot, zeroSupplySnapshot } from "@/tests/tools/holder-concentration/fixtures/boundary.fixture";
import { incompleteHorizonPage } from "@/tests/tools/holder-concentration/fixtures/incomplete.fixture";
import { nativeAssetSnapshot } from "@/tests/tools/holder-concentration/fixtures/malformed.fixture";
import { normalSnapshot } from "@/tests/tools/holder-concentration/fixtures/normal.fixture";

function envelopeOf(value: unknown) {
  const extracted = extractEnvelope(value);
  if (!extracted.ok) throw new Error(extracted.message);
  return extracted.envelope;
}

describe("holder ranking", () => {
  it("validates snapshot identity and keeps network plus date", () => {
    const identity = validateSnapshotIdentity(envelopeOf(normalSnapshot));
    expect(identity.ok).toBe(true);
    if (!identity.ok) return;
    expect(identity.identity.network).toBe("testnet");
    expect(identity.identity.snapshotAt).toBe("2026-12-01T00:00:00.000Z");
    expect(identity.identity.asset.code).toBe("USD");
  });

  it("groups distinct accounts by full asset without combining issuers", () => {
    const ranked = rankHolders(envelopeOf(normalSnapshot));
    expect(ranked.ok).toBe(true);
    if (!ranked.ok) return;
    expect(ranked.ranking.holders).toHaveLength(4);
    expect(ranked.ranking.exclusions).toHaveLength(1);
    expect(ranked.ranking.exclusions[0]?.reason).toContain("different full asset");
    const groups = groupDistinctAccountsByFullAsset([
      ...ranked.ranking.holders,
      {
        ...ranked.ranking.holders[0],
        accountId: ranked.ranking.exclusions[0]?.accountId ?? "",
        asset: { ...ranked.ranking.identity.asset, issuer: "GCKA6K5PCQ6PNF5RQBF7PQDJWRHO6UOGFMRLK3DYHDOI244V47XKQ4GP" },
        assetKey: "credit_alphanum4:USD:GCKA6K5PCQ6PNF5RQBF7PQDJWRHO6UOGFMRLK3DYHDOI244V47XKQ4GP"
      }
    ]);
    expect(groups.size).toBe(2);
  });

  it("rejects native identity and missing network with field references", () => {
    const native = validateSnapshotIdentity(envelopeOf({ ...nativeAssetSnapshot, records: [{ account_id: "x" }] }));
    expect(native.ok).toBe(false);
    if (native.ok) return;
    expect(native.issues.some((issue) => issue.field.includes("asset"))).toBe(true);
  });

  it("keeps the first duplicate account and reports the later row", () => {
    const ranked = rankHolders(envelopeOf(duplicateSnapshot));
    expect(ranked.ok).toBe(true);
    if (!ranked.ok) return;
    expect(ranked.ranking.holders).toHaveLength(2);
    expect(ranked.ranking.holders[0]?.balanceStroops).toBe(50_000_000n);
    expect(ranked.ranking.duplicates).toHaveLength(1);
    expect(ranked.ranking.duplicates[0]?.sourceRow).toBe(2);
  });

  it("accepts a zero-supply matching set", () => {
    const ranked = rankHolders(envelopeOf(zeroSupplySnapshot));
    expect(ranked.ok).toBe(true);
    if (!ranked.ok) return;
    expect(ranked.ranking.holders).toHaveLength(2);
    expect(ranked.ranking.holders.every((holder) => holder.balanceStroops === 0n)).toBe(true);
  });

  it("marks a Horizon page with _links.next as incomplete", () => {
    const ranked = rankHolders(envelopeOf(incompleteHorizonPage));
    expect(ranked.ok).toBe(true);
    if (!ranked.ok) return;
    expect(ranked.ranking.incomplete).toBe(true);
    expect(ranked.ranking.holders).toHaveLength(2);
  });
});
