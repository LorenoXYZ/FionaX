import { formatAmount, formatAsset } from "@/app/tools/holder-concentration/lib/format";
import { SnapshotIdentity } from "@/app/tools/holder-concentration/components/SnapshotIdentity";
import type { RankingSuccess } from "@/app/tools/holder-concentration/types";

export function HolderRankingView({ ranking }: { ranking: RankingSuccess }) {
  return (
    <section aria-labelledby="holder-ranking-heading" className="space-y-4">
      <h2 id="holder-ranking-heading" className="text-lg font-black text-[#172033]">
        Normalized holders
      </h2>
      <SnapshotIdentity identity={ranking.identity} />
      <p className="text-sm text-[#4e5c73]">
        Target asset {formatAsset(ranking.identity.asset)}. Distinct accounts are grouped by full asset key {ranking.identity.assetKey}.
      </p>
      <div className="overflow-x-auto">
        <table className="min-w-full border-collapse text-left text-sm">
          <caption className="mb-2 text-left font-bold">Matching trustline balances</caption>
          <thead>
            <tr className="border-b border-[#cfe0ea]">
              <th scope="col" className="px-2 py-2">Source row</th>
              <th scope="col" className="px-2 py-2">Account</th>
              <th scope="col" className="px-2 py-2">Balance</th>
            </tr>
          </thead>
          <tbody>
            {ranking.holders.map((holder) => (
              <tr key={`${holder.accountId}-${holder.sourceRow}`} id={`holder-row-${holder.sourceRow}`} className="border-b border-[#e6eef3]">
                <td className="px-2 py-2">{holder.sourceRow}</td>
                <td className="break-all px-2 py-2 font-mono text-xs">{holder.accountId}</td>
                <td className="px-2 py-2">{formatAmount(holder.balanceStroops)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {ranking.exclusions.length > 0 ? (
        <div>
          <h3 className="font-bold text-[#172033]">Exclusions</h3>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
            {ranking.exclusions.map((item) => (
              <li key={`ex-${item.sourceRow}`}>
                Row {item.sourceRow}: {item.reason}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      {ranking.duplicates.length > 0 ? (
        <div>
          <h3 className="font-bold text-[#172033]">Duplicate accounts</h3>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
            {ranking.duplicates.map((item) => (
              <li key={`dup-${item.sourceRow}`}>
                Row {item.sourceRow}: {item.reason}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  );
}
