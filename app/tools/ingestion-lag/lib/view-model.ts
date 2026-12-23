import type { Result } from "../types";
export function resultSummary(result: Result): string {
  if (result.kind === "empty") return "Empty result: both input arrays are empty.";
  const unmatched = result.unmatchedHorizon.length + result.unmatchedTip.length;
  return `${result.pairs.length} paired sample${result.pairs.length === 1 ? "" : "s"}; ${unmatched} unmatched; ${result.episodes.length} breach episode${result.episodes.length === 1 ? "" : "s"}.`;
}
