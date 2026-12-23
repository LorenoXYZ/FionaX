import { copy } from "@/app/tools/issuer-journal/copy";
import type { IssuerFlowsResult } from "@/app/tools/issuer-journal/types";
import { IssuerFlowsView } from "@/app/tools/issuer-journal/components/IssuerFlowsView";

export function EmptyJournalState({ flows }: { flows: IssuerFlowsResult }) {
  return (
    <section aria-labelledby="issuer-journal-empty-heading" className="space-y-4">
      <h2 id="issuer-journal-empty-heading" className="text-lg font-black">Empty result</h2>
      <p role="status" className="text-sm">{copy.emptyResult}</p>
      <IssuerFlowsView flows={flows} />
    </section>
  );
}
