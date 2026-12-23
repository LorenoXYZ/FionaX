import { copy } from "@/app/tools/token-event-ledger/copy";
import { OutcomeNotice } from "@/app/tools/token-event-ledger/components/OutcomeNotice";
import { TokenMovementsView } from "@/app/tools/token-event-ledger/components/TokenMovementsView";
import { TransferEventsView } from "@/app/tools/token-event-ledger/components/TransferEventsView";
import { formatSignedUnits } from "@/app/tools/token-event-ledger/lib/format";
import type { TokenEventLedgerResult as Result } from "@/app/tools/token-event-ledger/types";

export function TokenEventLedgerResult({ result }: { result: Result }) {
  return (
    <section
      id="token-event-ledger-results"
      aria-labelledby="token-event-ledger-summary-heading"
      className="space-y-5"
      tabIndex={-1}
    >
      <h2 id="token-event-ledger-summary-heading" className="text-xl font-black text-[#172033]">
        {copy.summaryHeading}
      </h2>
      <OutcomeNotice outcome={result.outcome} />
      <p className="min-w-0 break-all text-sm text-[#4e5c73]">
        {copy.selectedAccountLabel}: <span className="font-mono">{result.account}</span>
      </p>
      {result.network ? (
        <p className="min-w-0 break-words text-sm text-[#4e5c73]">
          {copy.networkLabel}: {result.network}
        </p>
      ) : null}
      {result.statements.length > 0 ? (
        <ul className="grid min-w-0 gap-2 lg:grid-cols-2">
          {result.statements.map((statement) => (
            <li key={statement.contract} className="min-w-0 rounded-md border border-[#cfe0ea] p-3 text-sm">
              <p className="break-all font-mono text-xs">{statement.contract}</p>
              <p>
                {copy.columnNet}: {formatSignedUnits(statement.netUnits)}
              </p>
            </li>
          ))}
        </ul>
      ) : null}
      <details open>
        <summary className="cursor-pointer font-bold text-[#172033]">{copy.detailHeading}</summary>
        <div className="mt-3 space-y-5">
          <TransferEventsView events={result.events} exclusions={result.exclusions} />
          {result.outcome !== "empty" ? <TokenMovementsView statements={result.statements} /> : null}
        </div>
      </details>
    </section>
  );
}
