"use client";

import { CharacterPanel } from "@/components/ui/CharacterPanel";
import { Card } from "@/components/ui/Card";
import { StatusMessage } from "@/components/ui/StatusMessage";
import { copy } from "@/app/tools/submission-timeline/copy";
import { useSubmissionTimeline } from "@/app/tools/submission-timeline/hooks/useSubmissionTimeline";
import { SubmissionTimelineForm } from "@/app/tools/submission-timeline/components/SubmissionTimelineForm";
import { SubmissionTimelineEmptyState } from "@/app/tools/submission-timeline/components/SubmissionTimelineEmptyState";
import { SubmissionTimelineResult } from "@/app/tools/submission-timeline/components/SubmissionTimelineResult";
import { EmptyResult } from "@/app/tools/submission-timeline/components/EmptyResult";
import { RowErrorList } from "@/app/tools/submission-timeline/components/RowErrorList";

export function SubmissionTimelinePanel() {
  const { state, submit, reset } = useSubmissionTimeline();

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-1 sm:px-0">
      <CharacterPanel tone="detective" eyebrow="Transactions" title={copy.title} description={copy.idle} />
      <Card className="space-y-5">
        <SubmissionTimelineForm
          onSubmit={submit}
          onReset={reset}
          loading={state.status === "loading"}
          error={state.status === "error" ? state.error.message : undefined}
        />
        {state.status === "idle" ? <SubmissionTimelineEmptyState /> : null}
        {state.status === "loading" ? (
          <p role="status" aria-live="polite" className="text-sm">
            {copy.loading}
          </p>
        ) : null}
        {state.status === "error" ? (
          <div className="space-y-3">
            <StatusMessage type="error" title="Cannot inspect this input" description={state.error.message} />
            <RowErrorList errors={state.error.fieldErrors ?? []} />
          </div>
        ) : null}
        {state.status === "empty" ? <EmptyResult result={state.result} /> : null}
        {state.status === "success" ? (
          <SubmissionTimelineResult
            key={state.result.timelines.map((timeline) => timeline.key).join("|")}
            result={state.result}
          />
        ) : null}
      </Card>
    </div>
  );
}
