import { stroopsToAmount } from "./amount";
import { formatAssetLabel } from "./asset-identity";
import { UTC_TOLERANCE_MS } from "./limits";
import type { FieldIssue, PaymentSeries } from "../types";

export function formatResultValue(value: string): string {
  return value.trim();
}

export function formatAmount(stroops: bigint, original?: string): string {
  return original && original.includes(".") ? original : stroopsToAmount(stroops);
}

export function formatTolerance(ms: number = UTC_TOLERANCE_MS): string {
  const hours = ms / (60 * 60 * 1000);
  return `${hours} hour${hours === 1 ? "" : "s"} UTC`;
}

export function formatIssue(issue: FieldIssue): string {
  const row = issue.row !== undefined ? `Row ${issue.row}` : "Export";
  const field = issue.field ? `, field ${issue.field}` : "";
  return `${row}${field}: ${issue.message}`;
}

export function formatSeriesTitle(series: PaymentSeries): string {
  const muxed = series.muxedId !== undefined ? ` muxed ID ${series.muxedId}` : "";
  return `${formatAmount(series.amountStroops, series.amount)} ${formatAssetLabel(series)} → ${shortenKey(series.recipient)}${muxed}`;
}

export function shortenKey(value: string): string {
  if (value.length <= 12) return value;
  return `${value.slice(0, 6)}…${value.slice(-6)}`;
}
