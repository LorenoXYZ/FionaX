import { copy } from "../copy";
import { SAMPLE_ANNOTATIONS } from "../lib/sample";

export function DataHistoryEmptyState() {
  return (
    <div className="space-y-3 text-sm text-[#68758a]">
      <p>{copy.empty}</p>
      <div>
        <p className="font-bold text-[#172033]">Annotated sample</p>
        <ul className="mt-2 list-disc space-y-1 pl-5">
          {SAMPLE_ANNOTATIONS.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}
