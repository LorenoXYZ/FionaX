import { copy } from "@/app/tools/signer-review/copy";
import { collectIncompleteReasons, groupByLastObservedUse } from "@/app/tools/signer-review/lib/activity-windows";
import { buildUsageIndex, joinSigners } from "@/app/tools/signer-review/lib/usage-index";
import type { NormalizedInput, SignerReviewResult } from "@/app/tools/signer-review/types";

/** Review listed signers against observed usage. Offline and deterministic. */
export function runSignerReview(input: NormalizedInput): SignerReviewResult {
  const index = buildUsageIndex(input);
  const joined = joinSigners(input, index);
  const groups = groupByLastObservedUse(joined, input.coverage);
  const incompleteReasons = collectIncompleteReasons(joined, input.incompleteReasons);
  const notes = [copy.noRemoval];
  if (input.network) notes.push(`Network identity preserved as ${input.network}.`);
  notes.push("Observations join only when signer key, type, and account all match inside the selected window.");

  const kind = input.signers.length === 0 ? "empty" : incompleteReasons.length > 0 ? "incomplete" : "complete";

  return {
    kind,
    network: input.network,
    window: input.window,
    coverage: input.coverage,
    index,
    joined,
    groups,
    incompleteReasons,
    notes
  };
}
