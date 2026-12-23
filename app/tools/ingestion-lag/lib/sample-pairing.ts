import type { Input, Observation, Pair } from "../types";

interface Pairing { pairs: Pair[]; unmatchedHorizon: Observation[]; unmatchedTip: Observation[] }
type Score = { count: number; skew: number };
const better = (a: Score, b: Score) => a.count > b.count || (a.count === b.count && a.skew < b.skew);
const byTime = (a: Observation, b: Observation) => a.timeMs - b.timeMs || a.row - b.row;

// Ordered matching maximizes the number of pairs, then minimizes total timestamp skew.
// Each observation is used at most once; ties prefer a pair and then input order.
export function pairSamples(input: Input): Pairing {
  const pairs: Pair[] = [];
  const matchedHorizon = new Set<Observation>();
  const matchedTip = new Set<Observation>();
  const networks = [...new Set([...input.horizon, ...input.tip].map((item) => item.network))].sort();
  for (const network of networks) {
    const horizon = input.horizon.filter((item) => item.network === network).sort(byTime);
    const tip = input.tip.filter((item) => item.network === network).sort(byTime);
    const rows = horizon.length + 1;
    const columns = tip.length + 1;
    const dp: Score[][] = Array.from({ length: rows }, () => Array.from({ length: columns }, () => ({ count: 0, skew: 0 })));
    const choice: ("pair" | "horizon" | "tip")[][] = Array.from({ length: rows }, () => Array(columns).fill("horizon"));
    for (let i = horizon.length - 1; i >= 0; i--) {
      for (let j = tip.length - 1; j >= 0; j--) {
        let best = dp[i + 1][j];
        let action: "pair" | "horizon" | "tip" = "horizon";
        if (better(dp[i][j + 1], best)) { best = dp[i][j + 1]; action = "tip"; }
        const difference = Math.abs(horizon[i].timeMs - tip[j].timeMs);
        if (difference <= input.toleranceSeconds * 1000) {
          const candidate = { count: dp[i + 1][j + 1].count + 1, skew: dp[i + 1][j + 1].skew + difference };
          if (better(candidate, best) || (candidate.count === best.count && candidate.skew === best.skew)) {
            best = candidate;
            action = "pair";
          }
        }
        dp[i][j] = best;
        choice[i][j] = action;
      }
    }
    let i = 0;
    let j = 0;
    while (i < horizon.length && j < tip.length) {
      const action = choice[i][j];
      if (action === "pair") {
        pairs.push({ horizon: horizon[i], tip: tip[j], skewSeconds: (tip[j].timeMs - horizon[i].timeMs) / 1000, lag: tip[j].ledger - horizon[i].ledger });
        matchedHorizon.add(horizon[i]);
        matchedTip.add(tip[j]);
        i++; j++;
      } else if (action === "horizon") i++;
      else j++;
    }
  }
  pairs.sort((a, b) => a.horizon.timeMs - b.horizon.timeMs || a.horizon.network.localeCompare(b.horizon.network) || a.horizon.row - b.horizon.row);
  return {
    pairs,
    unmatchedHorizon: input.horizon.filter((item) => !matchedHorizon.has(item)),
    unmatchedTip: input.tip.filter((item) => !matchedTip.has(item))
  };
}
