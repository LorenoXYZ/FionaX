import { copy } from "@/app/tools/submission-timeline/copy";
import type { SubmissionTimelineResult } from "@/app/tools/submission-timeline/types";
import { AttemptGroupsView } from "@/app/tools/submission-timeline/components/AttemptGroupsView";

export function EmptyResult({ result }: { result: SubmissionTimelineResult }) {
  return (
    <section aria-label="Empty submission timeline result" className="space-y-3">
      <h2 className="font-bold">Empty result</h2>
      <p role="status" className="text-sm">
        {copy.emptyResult}
      </p>
      <AttemptGroupsView result={result} />
    </section>
  );
}
