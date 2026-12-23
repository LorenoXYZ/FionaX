import { copy } from "../copy";
import { formatAssetLabel } from "../lib/asset-identity";
import { formatAmount, shortenKey } from "../lib/format";
import type { PaymentCalendarResult } from "../types";

/** First-step inspection of normalized payments and exclusions. */
export function PaymentSeriesView({
  result,
  highlightRow
}: {
  result: PaymentCalendarResult;
  highlightRow?: number | null;
}) {
  return (
    <section aria-labelledby="series-heading" className="min-w-0 space-y-4">
      <h2 id="series-heading" className="text-lg font-black text-[#172033]">
        {copy.seriesHeading}
      </h2>
      <p className="text-sm text-[#4e5c73]">
        Network {result.network}
        {result.sourceAccount ? ` · source ${shortenKey(result.sourceAccount)}` : ""}
        {` · as of ${result.asOf}`}
      </p>
      {result.payments.length === 0 ? (
        <p className="text-sm text-[#68758a]">No successful payments were normalized.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <caption className="sr-only">Successful payments grouped from the export</caption>
            <thead>
              <tr className="border-b border-[#cfe0ea]">
                <th className="py-2 pr-3">Row</th>
                <th className="py-2 pr-3">When (UTC)</th>
                <th className="py-2 pr-3">Recipient</th>
                <th className="py-2 pr-3">Muxed ID</th>
                <th className="py-2 pr-3">Asset</th>
                <th className="py-2 pr-3">Amount</th>
              </tr>
            </thead>
            <tbody>
              {result.payments.map((payment) => (
                <tr
                  key={payment.id}
                  id={`payment-row-${payment.row}`}
                  tabIndex={highlightRow === payment.row ? -1 : undefined}
                  className={`border-b border-[#eef3f7] ${highlightRow === payment.row ? "bg-[#fff7b8]" : ""}`}
                >
                  <td className="py-2 pr-3">{payment.row}</td>
                  <td className="py-2 pr-3 whitespace-nowrap">{payment.createdAt}</td>
                  <td className="break-all py-2 pr-3 font-mono text-xs">{payment.toMuxed ?? payment.to}</td>
                  <td className="py-2 pr-3">{payment.toMuxedId ?? "—"}</td>
                  <td className="py-2 pr-3">{formatAssetLabel(payment)}</td>
                  <td className="py-2 pr-3">{formatAmount(payment.amountStroops, payment.amount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <div>
        <h3 className="text-sm font-extrabold text-[#172033]">{copy.exclusionsHeading}</h3>
        {result.exclusions.length === 0 ? (
          <p className="mt-2 text-sm text-[#68758a]">No rows were excluded.</p>
        ) : (
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-[#4e5c73]">
            {result.exclusions.map((exclusion) => (
              <li key={`${exclusion.row}-${exclusion.reason}`}>
                Row {exclusion.row}
                {exclusion.id ? ` (${exclusion.id})` : ""}: {exclusion.reason}
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
