import type { IssuerJournalResult as Result } from "@/app/tools/issuer-journal/types";
import { formatAsset, formatNetwork } from "@/app/tools/issuer-journal/lib/format";
import { IssuerFlowsView } from "@/app/tools/issuer-journal/components/IssuerFlowsView";
import { MovementJournalView } from "@/app/tools/issuer-journal/components/MovementJournalView";
import { JournalViewSwitch } from "@/app/tools/issuer-journal/components/JournalViewSwitch";
import { EmptyJournalState } from "@/app/tools/issuer-journal/components/EmptyJournalState";
import { IncompleteEvidenceNotice } from "@/app/tools/issuer-journal/components/IncompleteEvidenceNotice";

export function IssuerJournalResult({ result }: { result: Result }) {
  return (
    <section aria-label="Issuer journal result" className="space-y-5">
      <p className="text-sm">
        {formatAsset(result.asset)} · {formatNetwork(result.network)} · source {result.source}
      </p>
      {result.notes.map((note) => (
        <p key={note} className="text-sm text-[#68758a]">{note}</p>
      ))}
      <IncompleteEvidenceNotice rows={result.flows.excluded} />
      {result.outcome === "empty" ? (
        <EmptyJournalState flows={result.flows} />
      ) : (
        <JournalViewSwitch
          summary={<MovementJournalView result={result} />}
          detail={<IssuerFlowsView flows={result.flows} />}
        />
      )}
    </section>
  );
}
