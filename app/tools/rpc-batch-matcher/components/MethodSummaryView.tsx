import type { MatchResult } from "../types";
export function MethodSummaryView({ result }: { result: MatchResult }) {
  return <section aria-labelledby="method-summary-heading">
    <h3 id="method-summary-heading" className="font-bold">Per-method summary</h3>
    <div className="overflow-x-auto"><table className="w-full min-w-[390px] text-left text-sm"><caption className="sr-only">Success, error, unresolved and duplicate calls by method</caption>
      <thead><tr><th scope="col">Method</th><th scope="col">Success</th><th scope="col">Error</th><th scope="col">Unresolved</th><th scope="col">Duplicate</th></tr></thead>
      <tbody>{result.summaries.map(row => <tr key={row.method} className="border-t"><th scope="row">{row.method}</th><td>{row.success}</td><td>{row.error}</td><td>{row.unresolved}</td><td>{row.duplicate}</td></tr>)}</tbody>
    </table></div>
  </section>;
}
