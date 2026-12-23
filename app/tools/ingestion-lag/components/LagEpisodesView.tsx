import type { Result } from "../types";
import { formatSeconds, formatSignedLedger, sourceRef } from "../lib/format";
export function LagEpisodesView({ result }: { result: Result }) {
  return <details open className="rounded border border-[#cfe0ea] p-3 text-sm">
    <summary className="cursor-pointer font-bold">Step 2: lag and breach episodes</summary>
    <div className="mt-3 space-y-4">
      <p>Threshold: absolute lag ≥ {result.input.thresholdLedgers.toString()} ledgers. A gap over {formatSeconds(result.input.maxGapSeconds)} or an unmatched sample ends an episode.</p>
      <section aria-label="Breach episodes">
        <h4 className="font-semibold">Episodes</h4>
        {result.episodes.length === 0 ? <p>No observed threshold breaches.</p> :
          <ol className="space-y-2">{result.episodes.map((episode, index) =>
            <li key={index} className="rounded border border-[#cfe0ea] p-2">
              <strong>{episode.network}</strong>: {episode.samples} breach sample{episode.samples === 1 ? "" : "s"} over {formatSeconds(episode.durationSeconds)}; peak absolute lag {episode.peakAbsoluteLag.toString()} ledgers.
              {" "}From <a className="underline" href={`#horizon-${episode.first.horizon.row}`}>{sourceRef("horizon", episode.first.horizon.row)}</a> to <a className="underline" href={`#horizon-${episode.last.horizon.row}`}>{sourceRef("horizon", episode.last.horizon.row)}</a>.
            </li>)}</ol>}
      </section>
      <section aria-label="Paired lag details">
        <h4 className="font-semibold">Paired samples</h4>
        {result.pairs.length === 0 ? <p>No comparable pairs.</p> :
          <ol className="space-y-2">{result.pairs.map((pair) =>
            <li key={`${pair.horizon.network}-${pair.horizon.row}`} className="rounded border border-[#cfe0ea] p-2">
              <strong>{pair.horizon.network}: {formatSignedLedger(pair.lag)} ledgers</strong> at {pair.horizon.observedAt}.
              {" "}<a className="underline" href={`#horizon-${pair.horizon.row}`}>{sourceRef("horizon", pair.horizon.row)}</a>
              {" "}↔ <a className="underline" href={`#tip-${pair.tip.row}`}>{sourceRef("tip", pair.tip.row)}</a>
              {" "}(tip time offset {formatSeconds(pair.skewSeconds)}).
            </li>)}</ol>}
      </section>
    </div>
  </details>;
}
