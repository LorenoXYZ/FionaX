import { CoverageDates } from "@/app/tools/signer-review/components/CoverageDates";
import { copy } from "@/app/tools/signer-review/copy";
import type { SignerReviewResult } from "@/app/tools/signer-review/types";

export function EmptyResult({ result }: { result: SignerReviewResult }) {
  return (
    <section aria-labelledby="signer-review-empty-result" className="space-y-2">
      <h2 id="signer-review-empty-result" className="text-lg font-black text-[#172033]">
        Empty result
      </h2>
      <CoverageDates coverage={result.coverage} />
      <p className="text-sm text-[#4e5c73]">{copy.emptyResult}</p>
    </section>
  );
}
