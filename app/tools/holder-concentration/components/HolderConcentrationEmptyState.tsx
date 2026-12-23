import { copy } from "@/app/tools/holder-concentration/copy";
import { SAMPLE_EXPECTED } from "@/app/tools/holder-concentration/lib/sample";

export function HolderConcentrationEmptyState() {
  return (
    <div className="space-y-2 text-sm text-[#68758a]">
      <p>{copy.empty}</p>
      <p>{copy.sampleNote}</p>
      <ul className="list-disc pl-5">
        {SAMPLE_EXPECTED.notes.map((note) => (
          <li key={note}>{note}</li>
        ))}
      </ul>
    </div>
  );
}
