import type { Observation, Result } from "../types";
import { formatLedger, formatSeconds, sourceRef } from "../lib/format";

function ObservationList({ title, rows, source }: { title: string; rows: Observation[]; source: "horizon" | "tip" }) {
  return <section aria-label={title} className="space-y-2">
    <h4 className="font-semibold">{title}</h4>
    {rows.length === 0 ? <p>None.</p> : <ul className="space-y-2">{rows.map((row) =>
      <li id={`${source}-${row.row}`} key={row.row} className="rounded border border-[#cfe0ea] p-2 break-words">
        <strong>{sourceRef(source, row.row)}</strong> — {row.network}, <time dateTime={row.observedAt}>{row.observedAt}</time>, ledger {formatLedger(row.ledger)}
      </li>)}</ul>}
  </section>;
}
export function SamplePairingView({ result }: { result: Result }) {
  return <details open className="rounded border border-[#cfe0ea] p-3 text-sm">
    <summary className="cursor-pointer font-bold">Step 1: pairing and source observations</summary>
    <div className="mt-3 space-y-4">
      <p>Same network, one to one, within ±{formatSeconds(result.input.toleranceSeconds)}. Matching maximizes the number of pairs and then minimizes total timestamp difference.</p>
      <p>{result.pairs.length} paired; {result.unmatchedHorizon.length} Horizon and {result.unmatchedTip.length} tip observations unmatched. Exclusions are never inferred across time.</p>
      <ObservationList title="Horizon source rows" rows={result.input.horizon} source="horizon" />
      <ObservationList title="Tip source rows" rows={result.input.tip} source="tip" />
      <section aria-label="Unmatched observations">
        <h4 className="font-semibold">Unmatched samples</h4>
        {result.unmatchedHorizon.length + result.unmatchedTip.length === 0 ? <p>None.</p> :
          <ul className="list-disc pl-5">{[...result.unmatchedHorizon, ...result.unmatchedTip].map((row) =>
            <li key={`${row.source}-${row.row}`}><a className="underline" href={`#${row.source}-${row.row}`}>{sourceRef(row.source, row.row)}</a> — {row.network}, {row.observedAt}. No eligible counterpart within tolerance.</li>)}</ul>}
      </section>
    </div>
  </details>;
}
