import type { RefundCoverageResult } from "@/app/tools/refund-coverage/types";
import { copy } from "@/app/tools/refund-coverage/copy";
import { formatAmount, rowLabel } from "@/app/tools/refund-coverage/lib/format";
export function CoverageTotalsView({ result }: { result: RefundCoverageResult }) {
  return <section aria-labelledby="coverage-detail-title" className="space-y-3">
    <h3 id="coverage-detail-title" className="font-semibold">{copy.detail}</h3>
    {result.coverage.map(({ payment, applied, remaining, refunds }) => <details key={payment.id} className="rounded border p-3">
      <summary className="cursor-pointer font-semibold">
        {payment.id}: {formatAmount(applied)} {copy.applied}, {formatAmount(remaining)} {copy.remaining}
      </summary>
      <p className="text-sm">{copy.original} <a className="underline" href={`#source-row-${payment.row}`}>{rowLabel(payment.row)}</a>, {formatAmount(payment.amount)} {copy.units}</p>
      <ul className="list-disc pl-5 text-sm">
        {refunds.map((refund) => <li key={refund.id}>{refund.id}: {formatAmount(refund.amount)} at <a className="underline" href={`#source-row-${refund.row}`}>{rowLabel(refund.row)}</a></li>)}
      </ul>
    </details>)}
    <h3 className="font-semibold">{copy.exclusions}</h3>
    {result.unapplied.length === 0 ? <p className="text-sm">{copy.noExclusions}</p> :
      <ul className="space-y-2">{result.unapplied.map(({ refund, reason }) => <li key={refund.id} className="rounded border p-2 text-sm">
        {refund.id}: {copy.reasons[reason]} (<a className="underline" href={`#source-row-${refund.row}`}>{rowLabel(refund.row)}</a>)
      </li>)}</ul>}
  </section>;
}
