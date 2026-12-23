"use client";

import type { StatusTimeline } from "@/app/tools/submission-timeline/types";
import { formatElapsed, formatGroupTitle, formatTerminal } from "@/app/tools/submission-timeline/lib/format";

interface Props {
  timelines: StatusTimeline[];
  selectedKey: string;
  onSelect: (key: string) => void;
}

export function AttemptSummary({ timelines, selectedKey, onSelect }: Props) {
  return (
    <div className="space-y-2">
      <h3 id="attempt-summary-heading" className="text-sm font-bold">
        Attempt summary
      </h3>
      <ul aria-labelledby="attempt-summary-heading" className="grid gap-2 md:grid-cols-2">
        {timelines.map((timeline) => {
          const selected = timeline.key === selectedKey;
          return (
            <li key={timeline.key}>
              <button
                type="button"
                aria-pressed={selected}
                onClick={() => onSelect(timeline.key)}
                className={`w-full rounded-md border p-3 text-left text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#146783] ${
                  selected ? "border-[#146783] bg-[#e0f6ff]" : "border-[#cfe0ea] bg-white"
                }`}
              >
                <span className="block font-bold break-all">{formatGroupTitle(timeline)}</span>
                <span className="mt-1 block">Terminal {formatTerminal(timeline.terminalStatus)}</span>
                <span className="mt-1 block">Elapsed {formatElapsed(timeline.elapsedMs)}</span>
                <span className="mt-1 block">
                  {timeline.incomplete ? "Incomplete evidence" : "Terminal result observed"}
                  {timeline.contradictions.length > 0 ? " · contradictory status" : ""}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
