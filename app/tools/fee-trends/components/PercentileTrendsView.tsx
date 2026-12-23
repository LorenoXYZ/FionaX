import { copy } from "@/app/tools/fee-trends/copy";
import { formatAbsoluteChange, formatFee, formatSeriesLabel, formatTrendNote } from "@/app/tools/fee-trends/lib/format";
import type { MissingObservation, PercentileTrend } from "@/app/tools/fee-trends/types";

interface Props {
  trends: PercentileTrend[];
  missing: MissingObservation[];
}

export function PercentileTrendsView({ trends, missing }: Props) {
  return (
    <section className="space-y-3" aria-labelledby="fee-trends-heading">
      <h3 id="fee-trends-heading" className="text-lg font-black text-[#172033]">
        {copy.trendsHeading}
      </h3>
      <p className="text-xs text-[#68758a]">{copy.trendsCaption}</p>
      <div className="max-w-full overflow-x-auto" tabIndex={0} role="region" aria-label={copy.trendsScrollLabel}>
        <table className="w-max min-w-full text-left text-sm">
          <caption className="sr-only">{copy.trendsCaption}</caption>
          <thead>
            <tr>
              <th scope="col" className="px-2 py-2">
                {copy.columnSeries}
              </th>
              <th scope="col" className="px-2 py-2">
                {copy.columnPercentile}
              </th>
              <th scope="col" className="px-2 py-2">
                {copy.columnStart}
              </th>
              <th scope="col" className="px-2 py-2">
                {copy.columnEnd}
              </th>
              <th scope="col" className="px-2 py-2">
                {copy.columnChange}
              </th>
              <th scope="col" className="px-2 py-2">
                {copy.columnMissing}
              </th>
              <th scope="col" className="px-2 py-2">
                {copy.columnNotes}
              </th>
            </tr>
          </thead>
          <tbody>
            {trends.map((trend) => (
              <tr key={`${trend.series}-${trend.percentile}`}>
                <td className="px-2 py-2">{formatSeriesLabel(trend.series)}</td>
                <td className="px-2 py-2">{trend.percentile}</td>
                <td className="whitespace-nowrap px-2 py-2">{formatFee(trend.startValue)}</td>
                <td className="whitespace-nowrap px-2 py-2">{formatFee(trend.endValue)}</td>
                <td className="whitespace-nowrap px-2 py-2">{formatAbsoluteChange(trend.absoluteChange)}</td>
                <td className="px-2 py-2">{trend.missingCount}</td>
                <td className="px-2 py-2">
                  {formatTrendNote(trend)}
                  {trend.sourceAnchors[0] ? (
                    <>
                      {" "}
                      <a className="underline" href={`#${trend.sourceAnchors[0]}`}>
                        {copy.linkSource}
                      </a>
                    </>
                  ) : null}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {missing.length > 0 ? (
        <details open>
          <summary className="cursor-pointer text-sm font-bold text-[#172033]">{copy.missingHeading}</summary>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-[#4e5c73]">
            {missing.map((item) => (
              <li key={`${item.series}-${item.percentile}-${item.sourceIndex}`}>
                {formatSeriesLabel(item.series)} {item.percentile} {copy.missingOnLedger} {item.lastLedger}.{" "}
                <a className="underline" href={`#${item.anchorId}`}>
                  {copy.linkSource}
                </a>
              </li>
            ))}
          </ul>
        </details>
      ) : null}
    </section>
  );
}
