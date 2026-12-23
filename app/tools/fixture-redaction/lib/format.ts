import type { Finding } from "../types";
export function formatFinding(finding: Finding): string {
  const type = finding.kind === "account" ? "Account" : finding.kind === "memo" ? "Memo" : "Selected field";
  return `${type} at ${finding.path}`;
}
