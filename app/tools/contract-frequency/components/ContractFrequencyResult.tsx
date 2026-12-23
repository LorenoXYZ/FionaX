import { copy } from "../copy";
import type { FrequencyResult } from "../types";
import { CallCountsView } from "./CallCountsView";
import { InvocationWalkView } from "./InvocationWalkView";
import { EmptyResultNotice } from "./EmptyResultNotice";
import { IncompleteEvidenceNotice } from "./IncompleteEvidenceNotice";

export function ContractFrequencyResult({ result }: { result: FrequencyResult }) {
  return (
    <div className="space-y-5">
      <p className="text-sm font-bold text-[#172033]">{copy.networks[result.network]}</p>
      {result.empty ? <EmptyResultNotice /> : null}
      {result.incomplete ? <IncompleteEvidenceNotice exclusions={result.walk.exclusions} /> : null}
      {!result.empty ? <CallCountsView counts={result.counts} /> : null}
      {result.walk.nodes.length > 0 ? <InvocationWalkView walk={result.walk} /> : null}
    </div>
  );
}
