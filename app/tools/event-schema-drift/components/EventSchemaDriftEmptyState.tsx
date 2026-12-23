import { copy } from "../copy";
import { sampleAnnotations } from "../lib/sample";

export function EventSchemaDriftEmptyState() {
  return (
    <div className="space-y-3">
      <p className="text-sm text-[#68758a]">{copy.empty}</p>
      <section aria-labelledby="event-schema-drift-sample-title" className="rounded-md border border-[#cfe0ea] bg-white/70 p-3">
        <h2 id="event-schema-drift-sample-title" className="text-sm font-bold text-[#172033]">
          {copy.sampleTitle}
        </h2>
        <p className="mt-1 text-sm text-[#5d6b82]">{copy.sampleBody}</p>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-[#4e5c73]">
          {sampleAnnotations().map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
        <p className="mt-2 text-sm font-medium text-[#172033]">{copy.sampleExpected}</p>
      </section>
    </div>
  );
}
