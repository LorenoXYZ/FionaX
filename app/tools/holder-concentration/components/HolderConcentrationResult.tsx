import { StatusMessage } from "@/components/ui/StatusMessage";
import { copy } from "@/app/tools/holder-concentration/copy";
import { HolderRankingView } from "@/app/tools/holder-concentration/components/HolderRankingView";
import { ShareCurveView } from "@/app/tools/holder-concentration/components/ShareCurveView";
import type { HolderConcentrationResult as Result } from "@/app/tools/holder-concentration/types";

export function HolderConcentrationResult({ result }: { result: Result }) {
  return (
    <div className="space-y-6">
      {result.empty ? (
        <StatusMessage type="info" title="Empty result" description={copy.emptyResult} />
      ) : null}
      {result.curve.zeroSupply && !result.empty ? (
        <StatusMessage type="warning" title="Zero observed supply" description={copy.zeroSupply} />
      ) : null}
      {result.ranking.incomplete ? (
        <StatusMessage type="warning" title="Incomplete evidence" description={result.ranking.incompleteReason ?? copy.incomplete} />
      ) : null}
      <HolderRankingView ranking={result.ranking} />
      <ShareCurveView curve={result.curve} />
    </div>
  );
}
