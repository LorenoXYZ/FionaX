import { formatRow } from "../lib/format";
import type { MatchResult } from "../types";
export function RequestIndexView({ result }: { result: MatchResult }) {
  return <section aria-labelledby="request-index-heading" className="space-y-2">
    <h3 id="request-index-heading" className="font-bold">Request index</h3>
    <p className="text-sm">{result.requests.length} request rows · {result.notifications} notifications</p>
    <ol className="list-inside list-decimal break-all text-sm">{result.requests.map(row => <li key={row.row}><a className="underline" href="#rpc-requests">{formatRow(row)}</a>{row.id === undefined ? " · notification (excluded from matching)" : ""}</li>)}</ol>
  </section>;
}
