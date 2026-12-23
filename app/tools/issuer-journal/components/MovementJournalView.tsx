import type { IssuerJournalResult } from "@/app/tools/issuer-journal/types";
import { JournalSummary } from "@/app/tools/issuer-journal/components/JournalSummary";
import { formatAmount, formatFlowKind } from "@/app/tools/issuer-journal/lib/format";
import { rowLabel } from "@/app/tools/issuer-journal/lib/row-links";
import { copy } from "@/app/tools/issuer-journal/copy";

export function MovementJournalView({ result }: { result: IssuerJournalResult }) {
  return (
    <section aria-labelledby="movement-journal-heading" className="space-y-4">
      <h3 id="movement-journal-heading" className="text-lg font-black">Derived journal</h3>
      <JournalSummary journal={result.journal} />
      <div className="overflow-x-auto">
        <table className="min-w-full text-left text-sm">
          <caption className="text-left text-sm font-bold">Cumulative net movement after each classified row</caption>
          <thead>
            <tr>
              <th scope="col" className="p-2">Source row</th>
              <th scope="col" className="p-2">Kind</th>
              <th scope="col" className="p-2">Amount</th>
              <th scope="col" className="p-2">Gross issues</th>
              <th scope="col" className="p-2">Redemptions</th>
              <th scope="col" className="p-2">Net movement</th>
            </tr>
          </thead>
          <tbody>
            {result.journal.cumulative.map((step) => (
              <tr key={`cum-${step.index}`}>
                <th scope="row" className="p-2">
                  <a className="underline" href={step.href}>{rowLabel(step.index)} · {step.id}</a>
                </th>
                <td className="p-2">{formatFlowKind(step.kind)}</td>
                <td className="p-2 font-mono text-xs">{formatAmount(step.amountStroops)}</td>
                <td className="p-2 font-mono text-xs">{formatAmount(step.grossIssues)}</td>
                <td className="p-2 font-mono text-xs">{formatAmount(step.redemptions)}</td>
                <td className="p-2 font-mono text-xs">{formatAmount(step.netMovement)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-sm text-[#68758a]">{copy.supplyCaveat}</p>
    </section>
  );
}
