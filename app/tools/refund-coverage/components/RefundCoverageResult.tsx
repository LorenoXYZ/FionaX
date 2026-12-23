import type { RefundCoverageResult as Result } from "@/app/tools/refund-coverage/types";
import { copy } from "@/app/tools/refund-coverage/copy";
import { RefundLinksView } from "@/app/tools/refund-coverage/components/RefundLinksView";
import { CoverageTotalsView } from "@/app/tools/refund-coverage/components/CoverageTotalsView";
export function RefundCoverageResult({ result }: { result: Result }) {
  if (result.status === "empty") return <p role="status">{copy.empty}</p>;
  const applied = result.coverage.reduce((sum, row) => sum + row.applied, 0n);
  return <div className="space-y-5">
    <section aria-labelledby="coverage-summary-title" role="status" className="rounded border p-3">
      <h2 id="coverage-summary-title" className="font-semibold">{copy.summary}</h2>
      <p>{result.coverage.length} {copy.payments} · {applied.toString()} {copy.units} {copy.applied} · {result.unapplied.length} {copy.unappliedRefunds}</p>
      <p>{result.status === "complete" ? copy.complete : copy.incomplete}</p>
    </section>
    <CoverageTotalsView result={result} />
    <RefundLinksView result={result} />
  </div>;
}
