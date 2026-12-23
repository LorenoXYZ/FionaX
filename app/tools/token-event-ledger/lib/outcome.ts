import type { AnalysisOutcome, ContractStatement, NormalizedTransferEvent } from "@/app/tools/token-event-ledger/types";

export function outcomeFor(
  statements: ContractStatement[],
  events: NormalizedTransferEvent[]
): AnalysisOutcome {
  if (statements.length === 0) return "empty";
  const incomplete =
    statements.some((statement) => statement.decimalsMissing) ||
    events.some((event) => event.incompleteFields.length > 0);
  if (incomplete) return "incomplete";
  return "complete";
}
