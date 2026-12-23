import type { Input, Result } from "../types";
import { pairSamples } from "./sample-pairing";
import { findLagEpisodes } from "./lag-episodes";

export function runIngestionLag(input: Input): Result {
  const matched = pairSamples(input);
  return {
    kind: input.horizon.length === 0 && input.tip.length === 0 ? "empty" : matched.unmatchedHorizon.length || matched.unmatchedTip.length ? "incomplete" : "complete",
    input,
    ...matched,
    episodes: findLagEpisodes(matched.pairs, [...matched.unmatchedHorizon, ...matched.unmatchedTip], input.thresholdLedgers, input.maxGapSeconds)
  };
}
