import type { IssuerFlowsResult } from "@/app/tools/issuer-journal/types";
import { copy } from "@/app/tools/issuer-journal/copy";
import { formatAmount, formatFlowKind } from "@/app/tools/issuer-journal/lib/format";
import { rowAnchorId, rowLabel } from "@/app/tools/issuer-journal/lib/row-links";

export function IssuerFlowsView({ flows }: { flows: IssuerFlowsResult }) {
  return (
    <section aria-labelledby="issuer-flows-heading" className="space-y-4">
      <h3 id="issuer-flows-heading" className="text-lg font-black">Normalized inputs and exclusions</h3>
      <p className="text-sm text-[#68758a]">
        {flows.issuerToHolderCount} issuer-to-holder, {flows.holderToIssuerCount} holder-to-issuer, {flows.peerCount} peer transfers.
      </p>
      <div className="overflow-x-auto">
        <table className="min-w-full text-left text-sm">
          <caption className="sr-only">Classified payments for the selected asset</caption>
          <thead>
            <tr>
              <th scope="col" className="p-2">Row</th>
              <th scope="col" className="p-2">Id</th>
              <th scope="col" className="p-2">Kind</th>
              <th scope="col" className="p-2">From</th>
              <th scope="col" className="p-2">To</th>
              <th scope="col" className="p-2">Amount</th>
            </tr>
          </thead>
          <tbody>
            {flows.classified.map((row) => (
              <tr key={`flow-${row.index}`} id={rowAnchorId(row.index)}>
                <th scope="row" className="p-2 font-mono text-xs">{rowLabel(row.index)}</th>
                <td className="p-2 font-mono text-xs">{row.id}</td>
                <td className="p-2">{formatFlowKind(row.kind)}</td>
                <td className="break-all p-2 font-mono text-xs">{row.from}</td>
                <td className="break-all p-2 font-mono text-xs">{row.to}</td>
                <td className="p-2 font-mono text-xs">{formatAmount(row.amountStroops)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {flows.excluded.length > 0 ? (
        <div>
          <h4 className="font-bold">Exclusions</h4>
          <ul className="mt-2 space-y-2">
            {flows.excluded.map((row) => (
              <li key={`ex-${row.index}`} id={rowAnchorId(row.index)} className="rounded-md border border-[#cfe0ea] p-3 text-sm">
                <p className="font-bold">{rowLabel(row.index)} · {copy.exclusion[row.kind]}</p>
                <p className="mt-1 text-[#4e5c73]">{row.reason}{row.field ? ` Field: ${row.field}.` : ""}{row.id ? ` Id: ${row.id}.` : ""}</p>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  );
}
