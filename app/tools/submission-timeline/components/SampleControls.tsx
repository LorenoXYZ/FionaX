"use client";

import { Button } from "@/components/ui/Button";
import { annotatedSample } from "@/app/tools/submission-timeline/sample";
import { copy } from "@/app/tools/submission-timeline/copy";

interface Props {
  onLoadSample: () => void;
  loading: boolean;
}

export function SampleControls({ onLoadSample, loading }: Props) {
  return (
    <div className="space-y-2 rounded-md border border-[#cfe0ea] bg-white/70 p-3">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm font-bold">{annotatedSample.title}</p>
        <Button type="button" variant="secondary" onClick={onLoadSample} disabled={loading}>
          Load annotated sample
        </Button>
      </div>
      <ul className="list-disc space-y-1 pl-5 text-xs text-[#5d6b82]">
        {copy.sampleNotes.map((note) => (
          <li key={note}>{note}</li>
        ))}
      </ul>
      <p className="text-xs text-[#68758a]">
        Expected: {annotatedSample.expected.groupCount} hash groups, duplicate-then-success elapsed{" "}
        {annotatedSample.expected.duplicateSuccessElapsedMs} ms, {annotatedSample.expected.incompleteGroups} incomplete
        group, contradictory SUCCESS/FAILED evidence, {annotatedSample.expected.exclusions} exclusion.
      </p>
    </div>
  );
}
