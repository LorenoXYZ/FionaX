import { copy } from "@/app/tools/issuer-journal/copy";
import type { ExcludedRow } from "@/app/tools/issuer-journal/types";
import { formatRowReference } from "@/app/tools/issuer-journal/lib/format";

export function IncompleteEvidenceNotice({ rows }: { rows: ExcludedRow[] }) {
  const gaps = rows.filter((row) => row.kind === "incomplete" || row.kind === "malformed");
  if (gaps.length === 0) return null;
  return (
    <aside role="status" aria-labelledby="issuer-journal-incomplete-heading" className="rounded-md border border-[#ffc3a8]/80 bg-[#fff2e9] p-4">
      <h2 id="issuer-journal-incomplete-heading" className="text-sm font-extrabold">Incomplete evidence</h2>
      <p className="mt-1 text-sm text-[#4e5c73]">{copy.incomplete}</p>
      <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
        {gaps.map((row) => (
          <li key={`gap-${row.index}`}>{formatRowReference(row.index, row.field)}: {row.reason}</li>
        ))}
      </ul>
    </aside>
  );
}
