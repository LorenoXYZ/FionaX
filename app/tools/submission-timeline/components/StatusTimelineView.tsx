import type { StatusTimeline } from "@/app/tools/submission-timeline/types";
import {
  formatElapsed,
  formatMethod,
  formatSourceRef,
  formatStatus,
  formatTerminal
} from "@/app/tools/submission-timeline/lib/format";

export function StatusTimelineView({ timeline }: { timeline: StatusTimeline }) {
  return (
    <section aria-labelledby="status-detail-heading" className="space-y-3">
      <h3 id="status-detail-heading" className="font-bold">
        Status timeline detail
      </h3>
      <p className="text-sm break-all">
        {timeline.network} · {timeline.hash}
      </p>
      <p className="text-sm">
        First attempt {timeline.firstTimestamp}. Terminal {formatTerminal(timeline.terminalStatus)}. Elapsed{" "}
        {formatElapsed(timeline.elapsedMs)}.
      </p>
      <p className="text-sm">
        {timeline.duplicateCount} duplicate submission{timeline.duplicateCount === 1 ? "" : "s"} · {timeline.notFoundCount}{" "}
        not-found poll{timeline.notFoundCount === 1 ? "" : "s"}
        {timeline.incomplete ? " · incomplete evidence" : ""}
      </p>
      {timeline.contradictions.length > 0 ? (
        <ul className="list-disc space-y-1 pl-5 text-sm text-[#9f342d]">
          {timeline.contradictions.map((item) => (
            <li key={`${item.kind}-${item.rows.join("-")}`}>
              {item.message} Rows {item.rows.join(", ")}.
            </li>
          ))}
        </ul>
      ) : null}
      <ol className="space-y-2">
        {timeline.attempts.map((attempt, index) => (
          <li key={`${timeline.key}-${attempt.row}`}>
            <details className="rounded-md border border-[#cfe0ea] p-3" open={index === 0}>
              <summary className="cursor-pointer text-sm font-bold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#146783]">
                {formatMethod(attempt.method)} · {formatStatus(attempt.status)}
              </summary>
              <div className="mt-2 space-y-1 text-sm">
                <p>
                  Source{" "}
                  <a href={`#attempt-row-${attempt.row}`} className="underline">
                    {formatSourceRef(attempt.row, attempt.id)}
                  </a>
                </p>
                <p>{attempt.timestamp}</p>
                {timeline.firstTerminal?.row === attempt.row ? <p>First observed terminal result.</p> : null}
              </div>
            </details>
          </li>
        ))}
      </ol>
    </section>
  );
}
