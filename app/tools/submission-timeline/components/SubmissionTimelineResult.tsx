"use client";

import { useState } from "react";
import type { SubmissionTimelineResult as Result } from "@/app/tools/submission-timeline/types";
import { copy } from "@/app/tools/submission-timeline/copy";
import { AttemptGroupsView } from "@/app/tools/submission-timeline/components/AttemptGroupsView";
import { StatusTimelineView } from "@/app/tools/submission-timeline/components/StatusTimelineView";
import { AttemptSummary } from "@/app/tools/submission-timeline/components/AttemptSummary";
import { IncompleteNotice } from "@/app/tools/submission-timeline/components/IncompleteNotice";
import { ContradictionNotice } from "@/app/tools/submission-timeline/components/ContradictionNotice";
import { RowErrorList } from "@/app/tools/submission-timeline/components/RowErrorList";

export function SubmissionTimelineResult({ result }: { result: Result }) {
  const [selectedKey, setSelectedKey] = useState(result.timelines[0]?.key ?? "");
  const selected = result.timelines.find((timeline) => timeline.key === selectedKey) ?? result.timelines[0];

  return (
    <section aria-label="Submission timeline result" className="space-y-5">
      <h2 className="font-bold">Submission timeline results</h2>
      <p role="status" className="text-sm">
        {result.timelines.length} hash group{result.timelines.length === 1 ? "" : "s"} from {result.attempts.length} indexed
        attempts.
        {result.incomplete ? " Incomplete evidence is marked." : ""}
      </p>
      <p className="text-sm text-[#68758a]">{copy.caveat}</p>
      <IncompleteNotice incomplete={result.incomplete} />
      <ContradictionNotice count={result.contradictionCount} />
      <RowErrorList errors={result.rowErrors} />
      <AttemptSummary timelines={result.timelines} selectedKey={selected?.key ?? ""} onSelect={setSelectedKey} />
      {selected ? <StatusTimelineView timeline={selected} /> : null}
      <AttemptGroupsView result={result} />
    </section>
  );
}
