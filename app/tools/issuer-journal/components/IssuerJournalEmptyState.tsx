import { copy } from "@/app/tools/issuer-journal/copy";

export function IssuerJournalEmptyState() {
  return (
    <p className="text-sm text-[#68758a]" id="issuer-journal-idle">
      {copy.emptyIdle}
    </p>
  );
}
