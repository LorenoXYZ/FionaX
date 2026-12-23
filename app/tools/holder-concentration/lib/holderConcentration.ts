import { rankHolders } from "@/app/tools/holder-concentration/lib/holder-ranking";
import { toolError } from "@/app/tools/holder-concentration/lib/holderConcentration.errors";
import { buildShareCurve } from "@/app/tools/holder-concentration/lib/share-curve";
import type { HolderConcentrationError, HolderConcentrationInput, HolderConcentrationResult } from "@/app/tools/holder-concentration/types";

export function runHolderConcentration(
  input: HolderConcentrationInput
): { ok: true; result: HolderConcentrationResult } | { ok: false; error: HolderConcentrationError } {
  const ranked = rankHolders(input.envelope);
  if (!ranked.ok) {
    const identityFailed = ranked.issues.some((issue) => issue.row === undefined);
    return {
      ok: false,
      error: toolError(identityFailed ? "identity_invalid" : "row_invalid", ranked.issues)
    };
  }

  const curve = buildShareCurve(ranked.ranking.holders, input.topN);
  return {
    ok: true,
    result: {
      ranking: ranked.ranking,
      curve,
      empty: ranked.ranking.holders.length === 0
    }
  };
}
