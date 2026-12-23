import { stroopsToAmount } from "@/app/tools/holder-concentration/lib/amount";
import { formatAssetLabel } from "@/app/tools/holder-concentration/lib/asset-key";
import type { IssuedAsset, ShareRow } from "@/app/tools/holder-concentration/types";

export function formatAmount(stroops: bigint): string {
  return stroopsToAmount(stroops);
}

export function formatAsset(asset: IssuedAsset): string {
  return `${formatAssetLabel(asset)} (${asset.type})`;
}

export function formatExactShare(numerator: bigint, denominator: bigint): string {
  if (denominator === 0n) return "undefined";
  return `${numerator.toString()}/${denominator.toString()}`;
}

export function formatSharePercent(numerator: bigint, denominator: bigint): string {
  if (denominator === 0n) return "undefined";
  const scaled = (numerator * 1_000_000n) / denominator;
  const whole = scaled / 10_000n;
  const fraction = (scaled % 10_000n).toString().padStart(4, "0");
  return `${whole.toString()}.${fraction}%`;
}

export function formatShareRow(row: ShareRow): string {
  return `#${row.rank} ${row.accountId} ${formatAmount(row.balanceStroops)} ${formatSharePercent(row.shareNumerator, row.shareDenominator)}`;
}

export function formatNetwork(network: string): string {
  return network;
}
