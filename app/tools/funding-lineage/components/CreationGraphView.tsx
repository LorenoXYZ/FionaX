import { formatAccount, formatAsset, formatBalance, formatRowRef } from "../lib/format";
import type { CreationGraph } from "../types";

export function CreationGraphView({ graph }: { graph: CreationGraph }) {
  return (
    <section className="space-y-4" aria-labelledby="creation-graph-heading">
      <h2 id="creation-graph-heading" className="text-base font-extrabold text-[#172033]">
        Creation graph
      </h2>
      <p className="text-sm text-[#68758a]">
        Directed edges run from each funder to the created account. Unsuccessful or incomplete rows stay listed as exclusions.
      </p>
      <div className="overflow-x-auto">
        <table className="min-w-full text-left text-sm">
          <caption className="sr-only">Successful create_account edges</caption>
          <thead>
            <tr className="border-b border-[#cfe0ea] text-[#68758a]">
              <th className="py-2 pr-3 font-bold">Row</th>
              <th className="py-2 pr-3 font-bold">Funder</th>
              <th className="py-2 pr-3 font-bold">Account</th>
              <th className="py-2 pr-3 font-bold">Balance</th>
              <th className="py-2 pr-3 font-bold">Asset</th>
              <th className="py-2 font-bold">Transaction</th>
            </tr>
          </thead>
          <tbody>
            {graph.edges.map((edge) => (
              <tr id={`creation-row-${edge.record.row}`} key={`${edge.record.row}-${edge.record.operationId}`} className="border-b border-[#eef3f7] align-top">
                <td className="py-2 pr-3">{edge.record.row}</td>
                <td className="py-2 pr-3 font-mono text-xs" title={edge.from}>{formatAccount(edge.from)}</td>
                <td className="py-2 pr-3 font-mono text-xs" title={edge.to}>{formatAccount(edge.to)}</td>
                <td className="py-2 pr-3">{formatBalance(edge.record.startingBalanceStroops)}</td>
                <td className="py-2 pr-3">{formatAsset(edge.record.asset)}</td>
                <td className="py-2 font-mono text-xs break-all">{edge.record.transactionHash}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {graph.exclusions.length > 0 ? (
        <div>
          <h3 className="text-sm font-extrabold text-[#172033]">Exclusions</h3>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-[#4e5c73]">
            {graph.exclusions.map((exclusion) => (
              <li key={exclusion.row}>
                {formatRowRef(exclusion.row)}: {exclusion.reason}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  );
}
