import { copy } from "../copy";
import { formatAccount, formatNetwork } from "../lib/format";
import type { FundingLineageResult } from "../types";

export function LineageSummary({ result }: { result: FundingLineageResult }) {
  const pathLength = result.earliestPath?.steps.length ?? 0;
  return (
    <section className="space-y-3" aria-labelledby="lineage-summary-heading" tabIndex={0}>
      <h2 id="lineage-summary-heading" className="text-base font-extrabold text-[#172033]">
        Summary
      </h2>
      <dl className="grid gap-2 text-sm sm:grid-cols-2">
        <div>
          <dt className="font-bold text-[#68758a]">Network</dt>
          <dd>{formatNetwork(result.network)}</dd>
        </div>
        <div>
          <dt className="font-bold text-[#68758a]">Selected account</dt>
          <dd className="break-all font-mono text-xs">{result.account}</dd>
        </div>
        <div>
          <dt className="font-bold text-[#68758a]">Evidence</dt>
          <dd>{result.status === "complete" ? "Complete for this paste" : result.status === "empty" ? "Empty result" : "Incomplete evidence"}</dd>
        </div>
        <div>
          <dt className="font-bold text-[#68758a]">Earliest path steps</dt>
          <dd>{pathLength}</dd>
        </div>
        <div>
          <dt className="font-bold text-[#68758a]">Successful creations</dt>
          <dd>{result.graph.records.length}</dd>
        </div>
        <div>
          <dt className="font-bold text-[#68758a]">Excluded rows</dt>
          <dd>{result.graph.exclusions.length}</dd>
        </div>
      </dl>
      {result.earliestPath ? (
        <p className="text-sm text-[#172033]">
          Earliest funding starts at {formatAccount(result.account)} and walks toward{" "}
          {formatAccount(result.earliestPath.steps[result.earliestPath.steps.length - 1]?.funder ?? result.account)}.
        </p>
      ) : (
        <p className="text-sm text-[#172033]">{copy.emptyResult}</p>
      )}
      {result.status === "incomplete" ? (
        <p role="status" className="text-sm text-[#9a513f]">
          {copy.incomplete}
        </p>
      ) : null}
    </section>
  );
}
