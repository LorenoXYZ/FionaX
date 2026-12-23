import type { RefundCoverageResult } from "@/app/tools/refund-coverage/types";
import { copy } from "@/app/tools/refund-coverage/copy";
import { formatAmount, rowLabel } from "@/app/tools/refund-coverage/lib/format";
export function RefundLinksView({ result }: { result: RefundCoverageResult }) {
  return <section aria-labelledby="refund-links-title" className="space-y-3">
    <h3 id="refund-links-title" className="font-semibold">{copy.normalized}</h3>
    <ol className="space-y-2">
      {result.rows.map((row) => <li key={row.row} id={`source-row-${row.row}`} className="rounded border p-2 text-sm break-all">
        <strong>{rowLabel(row.row)}: {row.type} {row.id}</strong>
        <span className="block">{formatAmount(row.amount)} {copy.units} · {row.asset} · {row.returnDestination} · {row.network}</span>
        {row.type === "refund" && <span className="block">{copy.references} {row.paymentId}</span>}
      </li>)}
    </ol>
  </section>;
}
