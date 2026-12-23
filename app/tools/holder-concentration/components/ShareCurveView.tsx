"use client";

import { useState } from "react";
import { formatAmount, formatExactShare, formatSharePercent } from "@/app/tools/holder-concentration/lib/format";
import { DenominatorNote } from "@/app/tools/holder-concentration/components/DenominatorNote";
import { copy } from "@/app/tools/holder-concentration/copy";
import type { ShareCurve } from "@/app/tools/holder-concentration/types";

export function ShareCurveView({ curve }: { curve: ShareCurve }) {
  const [openRank, setOpenRank] = useState<number | null>(null);

  return (
    <section aria-labelledby="share-curve-heading" className="space-y-4">
      <h2 id="share-curve-heading" className="text-lg font-black text-[#172033]">
        Top-{curve.topN} shares
      </h2>
      <DenominatorNote />
      <p className="text-sm" role="status">
        Observed total {formatAmount(curve.observedTotalStroops)} across {curve.holderCount} distinct accounts.
        {curve.zeroSupply ? ` ${copy.zeroSupply}` : null}
      </p>
      <div className="overflow-x-auto">
        <table className="min-w-full border-collapse text-left text-sm">
          <caption className="mb-2 text-left font-bold">Concentration summary</caption>
          <thead>
            <tr className="border-b border-[#cfe0ea]">
              <th scope="col" className="px-2 py-2">Rank</th>
              <th scope="col" className="px-2 py-2">Account</th>
              <th scope="col" className="px-2 py-2">Balance</th>
              <th scope="col" className="px-2 py-2">Share</th>
              <th scope="col" className="px-2 py-2">Cumulative</th>
              <th scope="col" className="px-2 py-2">Detail</th>
            </tr>
          </thead>
          <tbody>
            {curve.rows.map((row) => {
              const expanded = openRank === row.rank;
              return (
                <tr key={row.accountId} className="border-b border-[#e6eef3] align-top">
                  <td className="px-2 py-2">{row.rank}</td>
                  <td className="break-all px-2 py-2 font-mono text-xs">{row.accountId}</td>
                  <td className="px-2 py-2">{formatAmount(row.balanceStroops)}</td>
                  <td className="px-2 py-2">
                    {formatSharePercent(row.shareNumerator, row.shareDenominator)}
                    <span className="block text-xs text-[#68758a]">{formatExactShare(row.shareNumerator, row.shareDenominator)}</span>
                  </td>
                  <td className="px-2 py-2">{formatSharePercent(row.cumulativeStroops, row.shareDenominator)}</td>
                  <td className="px-2 py-2">
                    <button
                      type="button"
                      className="rounded-md border border-[#cfe0ea] px-2 py-1 text-xs font-bold"
                      aria-expanded={expanded}
                      aria-controls={`share-detail-${row.rank}`}
                      onClick={() => setOpenRank(expanded ? null : row.rank)}
                    >
                      {expanded ? "Hide source" : "Show source"}
                    </button>
                    {expanded ? (
                      <p id={`share-detail-${row.rank}`} className="mt-2 text-xs">
                        Linked to{" "}
                        <a href={`#holder-row-${row.sourceRow}`} className="underline">
                          source row {row.sourceRow}
                        </a>
                        . Cumulative balance {formatAmount(row.cumulativeStroops)}.
                      </p>
                    ) : (
                      <span id={`share-detail-${row.rank}`} hidden />
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="text-sm text-[#4e5c73]">
        Top-{curve.topN} holds {formatAmount(curve.topNStroops)}; remainder {formatAmount(curve.remainderStroops)}.
      </p>
    </section>
  );
}
