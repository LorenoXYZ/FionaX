import type { SubmissionTimelineResult } from "@/app/tools/submission-timeline/types";
import { formatHash, formatMethod, formatNetwork, formatSourceRef, formatStatus } from "@/app/tools/submission-timeline/lib/format";

export function AttemptGroupsView({ result }: { result: SubmissionTimelineResult }) {
  return (
    <section aria-labelledby="attempt-groups-heading" className="space-y-3">
      <h2 id="attempt-groups-heading" className="font-bold">
        Normalized attempt groups
      </h2>
      <p className="text-sm text-[#68758a]">
        {result.attempts.length} indexed attempts from {result.source.replaceAll("_", " ")}
        {result.network ? ` · envelope network ${result.network}` : ""}. Exclusions stay listed so the first step is
        inspectable.
      </p>
      {result.groups.length > 0 ? (
        <ol className="space-y-3">
          {result.groups.map((group) => (
            <li key={group.key} className="rounded-md border border-[#cfe0ea] p-3">
              <p className="text-sm font-bold break-all">
                {formatNetwork(group.network)} · {formatHash(group.hash)}
              </p>
              <ol className="mt-2 space-y-2">
                {group.attempts.map((attempt) => (
                  <li
                    id={`attempt-row-${attempt.row}`}
                    key={`${attempt.row}-${attempt.status}`}
                    className="text-sm break-words"
                  >
                    <p className="font-bold">
                      {formatSourceRef(attempt.row, attempt.id)} · {formatMethod(attempt.method)} ·{" "}
                      {formatStatus(attempt.status)}
                    </p>
                    <p>{attempt.timestamp}</p>
                  </li>
                ))}
              </ol>
            </li>
          ))}
        </ol>
      ) : (
        <p className="text-sm">No submission attempts were indexed.</p>
      )}
      {result.exclusions.length > 0 ? (
        <div>
          <h3 className="text-sm font-bold">Exclusions</h3>
          <ul className="list-disc space-y-1 pl-5 text-sm">
            {result.exclusions.map((item) => (
              <li key={`${item.row}-${item.type}`}>
                Row {item.row}
                {item.group ? ` (group ${item.group})` : ""} · {item.type}: {item.reason}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  );
}
