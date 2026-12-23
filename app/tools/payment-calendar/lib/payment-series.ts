import { readAssetIdentity } from "./asset-identity";
import { seriesKey } from "./recipient-identity";
import type { Exclusion, NormalizedPayment, PaymentSeries } from "../types";

export interface GroupedSeries {
  series: Omit<PaymentSeries, "pattern" | "utcToleranceMs" | "skipped" | "occurrences" | "nextEstimates" | "incomplete" | "notes">[];
  payments: NormalizedPayment[];
  exclusions: Exclusion[];
}

function sortPayments(a: NormalizedPayment, b: NormalizedPayment): number {
  if (a.createdAtMs !== b.createdAtMs) return a.createdAtMs - b.createdAtMs;
  return a.row - b.row;
}

/**
 * Keep the first copy of each operation id.
 * Later duplicates become exclusions and do not affect grouping.
 */
export function dedupePayments(payments: NormalizedPayment[]): {
  unique: NormalizedPayment[];
  exclusions: Exclusion[];
} {
  const seen = new Set<string>();
  const unique: NormalizedPayment[] = [];
  const exclusions: Exclusion[] = [];
  for (const payment of payments) {
    if (seen.has(payment.id)) {
      exclusions.push({
        row: payment.row,
        id: payment.id,
        reason: `Duplicate of operation ${payment.id}; the first row is kept.`
      });
      continue;
    }
    seen.add(payment.id);
    unique.push(payment);
  }
  return { unique, exclusions };
}

/**
 * Group successful payments by recipient, muxed ID, asset issuer, and exact amount.
 */
export function groupPaymentSeries(payments: NormalizedPayment[]): GroupedSeries {
  const { unique, exclusions } = dedupePayments(payments);
  const buckets = new Map<string, NormalizedPayment[]>();

  for (const payment of unique) {
    const asset = readAssetIdentity({
      asset_type: payment.assetType,
      asset_code: payment.assetType === "native" ? undefined : payment.assetCode,
      asset_issuer: payment.assetIssuer || undefined
    });
    const assetKey = "error" in asset ? payment.assetType : asset.key;
    const key = seriesKey({
      recipientBase: payment.to,
      muxedId: payment.toMuxedId,
      assetKey,
      amountStroops: payment.amountStroops
    });
    const list = buckets.get(key) ?? [];
    list.push(payment);
    buckets.set(key, list);
  }

  const series = [...buckets.entries()].map(([key, group]) => {
    const ordered = [...group].sort(sortPayments);
    const first = ordered[0];
    return {
      key,
      recipient: first.toMuxed ?? first.to,
      recipientBase: first.to,
      muxedId: first.toMuxedId,
      assetType: first.assetType,
      assetCode: first.assetCode,
      assetIssuer: first.assetIssuer,
      amount: first.amount,
      amountStroops: first.amountStroops,
      payments: ordered
    };
  });

  series.sort((a, b) => a.key.localeCompare(b.key));
  return { series, payments: unique.sort(sortPayments), exclusions };
}
