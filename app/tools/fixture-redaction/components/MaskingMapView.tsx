import type { Finding } from "../types";
import { formatFinding } from "../lib/format";
export function MaskingMapView({ findings, onLocate }: { findings: Finding[]; onLocate: (path: string) => void }) {
  return <details className="rounded-lg border border-[#cfe0ea] p-4" open>
    <summary className="cursor-pointer font-bold focus-visible:outline-2 focus-visible:outline-offset-2">Path-level redaction report ({findings.length})</summary>
    <p className="mt-2 text-sm">Select a path to focus the source JSON. Paths use JSON Pointer escapes.</p>
    <ol className="mt-3 max-h-64 space-y-2 overflow-y-auto text-sm">
      {findings.map((finding, index) => <li key={`${finding.path}-${index}`} className="flex flex-wrap items-center gap-2">
        <button type="button" onClick={() => onLocate(finding.path)} className="min-h-11 break-all rounded underline focus-visible:outline-2" aria-label={`Find ${formatFinding(finding)} in source JSON`}>
          {formatFinding(finding)}
        </button>
        <span aria-label="Replacement">→ {finding.replacement}</span>
      </li>)}
    </ol>
  </details>;
}
