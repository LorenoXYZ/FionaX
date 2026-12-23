import { utcDate } from "@/app/tools/signer-review/lib/time";
import type { ActivityGroup, CoverageDates, JoinedSigner } from "@/app/tools/signer-review/types";

export const UNOBSERVED_GROUP = "unobserved";

/** Group joined keys by last observed UTC date. Coverage dates travel with every group. */
export function groupByLastObservedUse(findings: JoinedSigner[], coverage: CoverageDates): ActivityGroup[] {
  const buckets = new Map<string, JoinedSigner[]>();

  for (const finding of findings) {
    const key = finding.lastObservedUse ? utcDate(finding.lastObservedUse) : UNOBSERVED_GROUP;
    const current = buckets.get(key) ?? [];
    current.push(finding);
    buckets.set(key, current);
  }

  const dated = [...buckets.keys()]
    .filter((key) => key !== UNOBSERVED_GROUP)
    .sort((left, right) => right.localeCompare(left));
  const ordered = buckets.has(UNOBSERVED_GROUP) ? [...dated, UNOBSERVED_GROUP] : dated;

  return ordered.map((lastObservedDate) => ({
    lastObservedDate,
    coverageStart: coverage.start,
    coverageEnd: coverage.end,
    findings: (buckets.get(lastObservedDate) ?? []).slice().sort((left, right) => left.signerRow - right.signerRow)
  }));
}

/** Collect incomplete reasons that apply to the grouped result as a whole. */
export function collectIncompleteReasons(findings: JoinedSigner[], extra: string[]): string[] {
  const reasons = [...extra];
  for (const finding of findings) {
    if (finding.evidence === "incomplete") {
      reasons.push(`signers[${finding.signerRow}] has incomplete evidence.`);
    }
  }
  return [...new Set(reasons)];
}
