import type { Episode, Observation, Pair } from "../types";

const absolute = (value: bigint) => value < 0n ? -value : value;
export function findLagEpisodes(pairs: Pair[], unmatched: Observation[], threshold: bigint, maxGapSeconds: number): Episode[] {
  const episodes: Episode[] = [];
  const networks = [...new Set(pairs.map((pair) => pair.horizon.network))];
  for (const network of networks) {
    const rows = pairs.filter((pair) => pair.horizon.network === network).sort((a, b) => a.horizon.timeMs - b.horizon.timeMs || a.horizon.row - b.horizon.row);
    const exclusions = unmatched.filter((item) => item.network === network);
    let current: Episode | undefined;
    for (const pair of rows) {
      const breached = absolute(pair.lag) >= threshold;
      const gap = current ? (pair.horizon.timeMs - current.last.horizon.timeMs) / 1000 : 0;
      const excludedBetween = current && exclusions.some((item) => item.timeMs > current!.last.horizon.timeMs && item.timeMs < pair.horizon.timeMs);
      if (!breached || gap > maxGapSeconds || excludedBetween) {
        if (current) episodes.push(current);
        current = undefined;
      }
      if (!breached) continue;
      if (!current) {
        current = { network, first: pair, last: pair, samples: 1, durationSeconds: 0, peakAbsoluteLag: absolute(pair.lag) };
      } else {
        current.last = pair;
        current.samples++;
        current.durationSeconds = (pair.horizon.timeMs - current.first.horizon.timeMs) / 1000;
        if (absolute(pair.lag) > current.peakAbsoluteLag) current.peakAbsoluteLag = absolute(pair.lag);
      }
    }
    if (current) episodes.push(current);
  }
  return episodes.sort((a, b) => a.first.horizon.timeMs - b.first.horizon.timeMs);
}
