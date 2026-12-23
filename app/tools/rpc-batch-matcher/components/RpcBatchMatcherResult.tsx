import type { MatchResult } from "../types";
import { RequestIndexView } from "./RequestIndexView";
import { MethodSummaryView } from "./MethodSummaryView";
import { ResponseMatchesView } from "./ResponseMatchesView";
export function RpcBatchMatcherResult({ result }: { result: MatchResult }) {
  const stateText = result.state === "empty" ? "Empty result: no calls or unexpected responses to match." : result.state === "incomplete" ? "Incomplete evidence: at least one call is unresolved, ambiguous, or has no matching request." : "All calls have a unique matching response.";
  return <section aria-labelledby="match-results-heading" className="space-y-5" aria-live="polite">
    <h2 id="match-results-heading" className="text-xl font-bold">Match results</h2>
    <p role="status" className="rounded-md bg-slate-100 p-3 text-sm">{stateText}</p>
    <RequestIndexView result={result} /><MethodSummaryView result={result} /><ResponseMatchesView result={result} />
  </section>;
}
