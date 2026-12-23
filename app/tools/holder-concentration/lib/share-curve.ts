import type { NormalizedHolder, ShareCurve, ShareRow } from "@/app/tools/holder-concentration/types";

export function compareHolders(left: NormalizedHolder, right: NormalizedHolder): number {
  if (left.balanceStroops !== right.balanceStroops) {
    return left.balanceStroops > right.balanceStroops ? -1 : 1;
  }
  if (left.accountId < right.accountId) return -1;
  if (left.accountId > right.accountId) return 1;
  return 0;
}

export function sortHoldersDeterministically(holders: readonly NormalizedHolder[]): NormalizedHolder[] {
  return [...holders].sort(compareHolders);
}

export function sumObservedBalances(holders: readonly NormalizedHolder[]): bigint {
  return holders.reduce((total, holder) => total + holder.balanceStroops, 0n);
}

export function buildShareCurve(holders: readonly NormalizedHolder[], topN: number): ShareCurve {
  const ranked = sortHoldersDeterministically(holders);
  const observedTotalStroops = sumObservedBalances(ranked);
  const zeroSupply = observedTotalStroops === 0n;
  const take = Math.min(topN, ranked.length);
  const selected = ranked.slice(0, take);

  let running = 0n;
  const rows: ShareRow[] = selected.map((holder, index) => {
    running += holder.balanceStroops;
    return {
      rank: index + 1,
      accountId: holder.accountId,
      balanceStroops: holder.balanceStroops,
      shareNumerator: holder.balanceStroops,
      shareDenominator: observedTotalStroops,
      cumulativeStroops: running,
      sourceRow: holder.sourceRow
    };
  });

  const topNStroops = running;
  return {
    observedTotalStroops,
    holderCount: ranked.length,
    topN,
    rows,
    topNStroops,
    remainderStroops: observedTotalStroops - topNStroops,
    zeroSupply
  };
}
