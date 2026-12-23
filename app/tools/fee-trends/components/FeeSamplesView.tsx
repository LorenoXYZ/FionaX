import { copy } from "@/app/tools/fee-trends/copy";
import { formatFee } from "@/app/tools/fee-trends/lib/format";
import type { NormalizedFeeSample, SampleExclusion } from "@/app/tools/fee-trends/types";

interface Props {
  samples: NormalizedFeeSample[];
  exclusions: SampleExclusion[];
}

export function FeeSamplesView({ samples, exclusions }: Props) {
  return (
    <section className="space-y-3" aria-labelledby="fee-samples-heading">
      <h3 id="fee-samples-heading" className="text-lg font-black text-[#172033]">
        {copy.samplesHeading}
      </h3>
      <p className="text-xs text-[#68758a]">{copy.samplesCaption}</p>
      <div className="max-w-full overflow-x-auto" tabIndex={0} role="region" aria-label={copy.samplesScrollLabel}>
        <table className="w-max min-w-full text-left text-sm">
          <caption className="sr-only">{copy.samplesCaption}</caption>
          <thead>
            <tr>
              <th scope="col" className="px-2 py-2">
                {copy.columnLedger}
              </th>
              <th scope="col" className="px-2 py-2">
                {copy.columnObserved}
              </th>
              <th scope="col" className="px-2 py-2">
                {copy.columnChargedP50}
              </th>
              <th scope="col" className="px-2 py-2">
                {copy.columnMaxP50}
              </th>
            </tr>
          </thead>
          <tbody>
            {samples.map((sample) => (
              <tr key={sample.anchorId} id={sample.anchorId} tabIndex={-1}>
                <td className="px-2 py-2 font-mono">{sample.lastLedger}</td>
                <td className="px-2 py-2">{sample.observedAt}</td>
                <td className="whitespace-nowrap px-2 py-2">{formatFee(sample.feeCharged?.percentiles.p50 ?? null)}</td>
                <td className="whitespace-nowrap px-2 py-2">{formatFee(sample.maxFee?.percentiles.p50 ?? null)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {exclusions.length > 0 ? (
        <div>
          <h4 className="text-sm font-bold text-[#172033]">{copy.exclusionsHeading}</h4>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-[#4e5c73]">
            {exclusions.map((exclusion) => (
              <li key={`${exclusion.reason}-${exclusion.sourceIndex}`}>{exclusion.detail}</li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  );
}
