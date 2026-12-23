import { copy } from "../copy";
import { formatCount, formatEffect, formatLedger, formatPath, shortContract } from "../lib/format";
import type { CallCountResult } from "../types";

export function CallCountsView({ counts }: { counts: CallCountResult }) {
  return (
    <section aria-labelledby="cf-summary-title" className="space-y-3">
      <h2 id="cf-summary-title" className="text-lg font-black text-[#172033]">{copy.summaryTitle}</h2>
      <p className="text-sm text-[#68758a]">{copy.countsHelp}</p>
      <div className="overflow-x-auto">
        <table className="min-w-full text-left text-sm">
          <caption className="sr-only">{copy.summaryTitle}</caption>
          <thead>
            <tr className="border-b border-[#d7e4ee] text-[#29364d]">
              <th scope="col" className="py-2 pr-3">{copy.contractColumn}</th>
              <th scope="col" className="py-2 pr-3">{copy.functionColumn}</th>
              <th scope="col" className="py-2 pr-3">{copy.committedLabel} {copy.directLabel}</th>
              <th scope="col" className="py-2 pr-3">{copy.committedLabel} {copy.nestedLabel}</th>
              <th scope="col" className="py-2 pr-3">{copy.attemptLabel} {copy.directLabel}</th>
              <th scope="col" className="py-2">{copy.attemptLabel} {copy.nestedLabel}</th>
            </tr>
          </thead>
          <tbody>
            {counts.rows.map((row) => (
              <tr key={row.key} className="align-top border-b border-[#eef3f7]">
                <td className="py-2 pr-3 font-mono">{shortContract(row.contractId)}</td>
                <td className="py-2 pr-3">{row.functionName}</td>
                <td className="py-2 pr-3">{formatCount(row.committedDirect)}</td>
                <td className="py-2 pr-3">{formatCount(row.committedNested)}</td>
                <td className="py-2 pr-3">{formatCount(row.attemptDirect)}</td>
                <td className="py-2">{formatCount(row.attemptNested)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="space-y-2">
        {counts.rows.map((row) => (
          <details key={`drill-${row.key}`} className="rounded-md border border-[#d7e4ee] bg-white/70 p-3">
            <summary className="cursor-pointer text-sm font-bold text-[#172033] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#146783]">
              {copy.drillDown}: {shortContract(row.contractId)}.{row.functionName}
            </summary>
            <ul className="mt-2 space-y-2 text-sm text-[#4e5c73]">
              {row.sources.map((source) => (
                <li key={`${source.invocationId}:${source.nodeIndex}`}>
                  {copy.sourceLabel} {source.invocationId} · {formatLedger(source.ledger)} · {formatEffect(source.effect)} · {copy.parentPathLabel} {formatPath(source.parentPath)}
                </li>
              ))}
            </ul>
          </details>
        ))}
      </div>
    </section>
  );
}
