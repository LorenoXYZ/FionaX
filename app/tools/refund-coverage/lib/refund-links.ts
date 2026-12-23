import type { ExportRow, UnappliedRow } from "@/app/tools/refund-coverage/types";
import { copy } from "@/app/tools/refund-coverage/copy";
export interface LinkedRefunds { payments: ExportRow[]; links: Map<string, ExportRow[]>; unapplied: UnappliedRow[] }
export function linkRefunds(rows: ExportRow[]): LinkedRefunds {
  const ids = new Set<string>();
  for (const row of rows) {
    if (ids.has(row.id)) throw new Error(copy.validation.duplicateLink(row.row, row.id));
    ids.add(row.id);
  }
  const payments = rows.filter((row) => row.type === "payment");
  const byId = new Map(payments.map((payment) => [payment.id, payment]));
  const links = new Map(payments.map((payment) => [payment.id, [] as ExportRow[]]));
  const unapplied: UnappliedRow[] = [];
  for (const refund of rows.filter((row) => row.type === "refund")) {
    const payment = byId.get(refund.paymentId);
    const reason = !payment ? "unknown_reference"
      : refund.asset !== payment.asset ? "asset_mismatch"
      : refund.returnDestination !== payment.returnDestination ? "destination_mismatch"
      : refund.network !== payment.network ? "network_mismatch" : null;
    if (reason) unapplied.push({ refund, reason });
    else links.get(refund.paymentId)!.push(refund);
  }
  return { payments, links, unapplied };
}
