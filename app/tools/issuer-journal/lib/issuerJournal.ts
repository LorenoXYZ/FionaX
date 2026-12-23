import { classifyIssuerFlows } from "@/app/tools/issuer-journal/lib/issuer-flows";
import { buildMovementJournal } from "@/app/tools/issuer-journal/lib/movement-journal";
import { copy } from "@/app/tools/issuer-journal/copy";
import type { IssuerJournalInput, IssuerJournalResult, JournalOutcome } from "@/app/tools/issuer-journal/types";

function outcomeFor(classifiedCount: number, incompleteCount: number, malformedCount: number): JournalOutcome {
  if (incompleteCount > 0 || malformedCount > 0) return "incomplete";
  if (classifiedCount === 0) return "empty";
  return "journal";
}

/** Classify pasted payments and build the issuance journal. Offline only. */
export function runIssuerJournal(input: IssuerJournalInput): IssuerJournalResult {
  const flows = classifyIssuerFlows(input.records, input.asset);
  const journal = buildMovementJournal(flows.classified);
  const incompleteCount = flows.excluded.filter((row) => row.kind === "incomplete").length;
  const malformedCount = flows.excluded.filter((row) => row.kind === "malformed").length;
  const outcome = outcomeFor(flows.classified.length, incompleteCount, malformedCount);
  const notes = [copy.supplyCaveat];
  if (outcome === "empty") notes.unshift(copy.emptyResult);
  if (outcome === "incomplete") notes.unshift(copy.incomplete);
  return {
    network: input.network,
    asset: input.asset,
    source: input.source,
    outcome,
    flows,
    journal,
    notes
  };
}
