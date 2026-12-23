import { formatRow } from "../lib/format";
import type { MatchResult } from "../types";
export function ResponseMatchesView({ result }: { result: MatchResult }) {
  return <section aria-labelledby="response-matches-heading" className="space-y-2">
    <h3 id="response-matches-heading" className="font-bold">Findings and source rows</h3>
    <p className="text-sm">{result.uncorrelated} uncorrelated responses · {result.duplicateIds} ambiguous IDs</p>
    <ol className="space-y-2">{result.findings.map((finding, index) => <li key={index} className="break-all rounded-md border p-3 text-sm">
      <strong className="capitalize">{finding.kind}</strong>: {finding.note}
      <div>{finding.request && <a className="underline" href="#rpc-requests">Request: {formatRow(finding.request)}</a>}</div>
      <div>{finding.response && <a className="underline" href="#rpc-responses">Response: {formatRow(finding.response)}</a>}</div>
    </li>)}</ol>
  </section>;
}
