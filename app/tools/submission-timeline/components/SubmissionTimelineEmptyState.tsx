import { copy } from "@/app/tools/submission-timeline/copy";

export function SubmissionTimelineEmptyState() {
  return (
    <div className="space-y-2 text-sm text-[#68758a]">
      <p>{copy.empty}</p>
      <p>Local processing only. Network identity and transaction hashes stay intact, and secret keys are rejected.</p>
    </div>
  );
}
