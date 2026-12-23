import { copy } from "../copy";

export function FundingLineageEmptyState() {
  return (
    <div className="space-y-2 text-sm text-[#68758a]">
      <p>{copy.emptyGuidance}</p>
      <p>{copy.sampleHelp}</p>
    </div>
  );
}
