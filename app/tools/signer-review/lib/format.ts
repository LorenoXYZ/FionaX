import type { CoverageDates, JoinedSigner, SignerType } from "@/app/tools/signer-review/types";

export function formatTimestamp(value: string | null): string {
  return value ?? "unknown";
}

export function formatCoverage(coverage: CoverageDates): string {
  return `Coverage ${formatTimestamp(coverage.start)} → ${formatTimestamp(coverage.end)}`;
}

export function formatSignerType(type: SignerType): string {
  return type.replaceAll("_", " ");
}

export function formatLastUse(value: string | null): string {
  return value ? value : "unobserved in selected window";
}

export function formatFindingLabel(finding: JoinedSigner): string {
  return `${finding.account} · ${finding.type} · ${finding.key}`;
}

export function formatWeight(weight: number | null): string {
  return weight === null ? "weight unknown" : `weight ${weight}`;
}

export function shortenKey(key: string): string {
  if (key.length <= 16) return key;
  return `${key.slice(0, 8)}…${key.slice(-6)}`;
}
