import { StatusMessage } from "@/components/ui/StatusMessage";
import { copy } from "@/app/tools/token-event-ledger/copy";
import type { AnalysisOutcome } from "@/app/tools/token-event-ledger/types";

export function OutcomeNotice({ outcome }: { outcome: AnalysisOutcome }) {
  if (outcome === "empty") {
    return <StatusMessage type="warning" title={copy.outcomeEmpty} description={copy.emptyResult} />;
  }
  if (outcome === "incomplete") {
    return <StatusMessage type="warning" title={copy.outcomeIncomplete} description={copy.incompleteEvidence} />;
  }
  return <StatusMessage type="success" title={copy.outcomeComplete} description={copy.completeResult} />;
}
