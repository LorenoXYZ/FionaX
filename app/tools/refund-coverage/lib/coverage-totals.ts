import type { CoverageRow, UnappliedRow } from "@/app/tools/refund-coverage/types";
import type { LinkedRefunds } from "@/app/tools/refund-coverage/lib/refund-links";
export function calculateCoverage(linked: LinkedRefunds): { coverage: CoverageRow[]; unapplied: UnappliedRow[] } {
  const unapplied = [...linked.unapplied];
  const coverage = linked.payments.map((payment) => {
    let applied = 0n;
    const refunds = [];
    for (const refund of linked.links.get(payment.id) ?? []) {
      if (refund.amount > payment.amount - applied) unapplied.push({ refund, reason: "over_refund" });
      else { applied += refund.amount; refunds.push(refund); }
    }
    return { payment, applied, remaining: payment.amount - applied, refunds };
  });
  return { coverage, unapplied };
}
