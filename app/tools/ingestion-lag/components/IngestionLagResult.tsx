import type { Result } from "../types";
import { copy } from "../copy";
import { resultSummary } from "../lib/view-model";
import { SamplePairingView } from "./SamplePairingView";
import { LagEpisodesView } from "./LagEpisodesView";
export function IngestionLagResult({ result }: { result: Result }) {
  return <section aria-label="Ingestion lag result" className="space-y-4">
    <h2 className="text-lg font-bold">Comparison results</h2>
    <p role="status" className="font-semibold">{resultSummary(result)}</p>
    {result.kind === "incomplete" && <p className="rounded border border-amber-400 p-2 text-sm">Incomplete evidence: inspect unmatched rows below. Breach duration only covers observed, consecutive pairs.</p>}
    {result.kind === "empty" && <p className="rounded border border-[#cfe0ea] p-2 text-sm">There are no observations to compare. Add rows to both arrays and try again.</p>}
    <p className="text-sm text-[#68758a]">{copy.caveat}</p>
    <LagEpisodesView result={result} />
    <SamplePairingView result={result} />
  </section>;
}
