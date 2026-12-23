import { copy } from "@/app/tools/fee-trends/copy";
import { FeeSamplesView } from "@/app/tools/fee-trends/components/FeeSamplesView";
import { OutcomeNotice } from "@/app/tools/fee-trends/components/OutcomeNotice";
import { PercentileTrendsView } from "@/app/tools/fee-trends/components/PercentileTrendsView";
import type { FeeTrendsResult as Result } from "@/app/tools/fee-trends/types";

export function FeeTrendsResult({ result }: { result: Result }) {
  return (
    <section id="fee-trends-results" aria-labelledby="fee-trends-summary-heading" className="space-y-5" tabIndex={-1}>
      <h2 id="fee-trends-summary-heading" className="text-xl font-black text-[#172033]">
        {copy.summaryHeading}
      </h2>
      <OutcomeNotice outcome={result.outcome} />
      {result.network ? <p className="text-sm text-[#4e5c73]">{result.network}</p> : null}
      <details open>
        <summary className="cursor-pointer font-bold text-[#172033]">{copy.detailHeading}</summary>
        <div className="mt-3 space-y-5">
          <FeeSamplesView samples={result.samples} exclusions={result.exclusions} />
          {result.outcome !== "empty" ? <PercentileTrendsView trends={result.trends} missing={result.missing} /> : null}
        </div>
      </details>
    </section>
  );
}
