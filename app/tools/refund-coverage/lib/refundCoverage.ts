import type { ExportRow, RefundCoverageResult } from "@/app/tools/refund-coverage/types";
import { linkRefunds } from "@/app/tools/refund-coverage/lib/refund-links";
import { calculateCoverage } from "@/app/tools/refund-coverage/lib/coverage-totals";
export function runRefundCoverage(rows: ExportRow[]): RefundCoverageResult {
  const { coverage, unapplied } = calculateCoverage(linkRefunds(rows));
  const status = rows.length === 0 ? "empty" : unapplied.length || !rows.some((row) => row.type === "refund") ? "incomplete" : "complete";
  return { rows, coverage, unapplied, status };
}
