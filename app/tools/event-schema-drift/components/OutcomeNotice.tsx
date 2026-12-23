import { StatusMessage } from "@/components/ui/StatusMessage";
import { copy } from "../copy";
import { formatOutcome } from "../lib/format";
import type { DriftResult } from "../types";

export function OutcomeNotice({ result }: { result: DriftResult }) {
  if (result.outcome === "empty") {
    return <StatusMessage type="info" title={copy.emptyTitle} description={copy.outcome.empty} />;
  }
  if (result.outcome === "incomplete") {
    return <StatusMessage type="warning" title={copy.incompleteTitle} description={copy.outcome.incomplete} />;
  }
  return (
    <StatusMessage
      type={result.outcome === "drift" ? "warning" : "success"}
      title={formatOutcome(result.outcome)}
      description={copy.outcome[result.outcome]}
    />
  );
}
