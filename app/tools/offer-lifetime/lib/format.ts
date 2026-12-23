import type { AssetIdentity, OfferEventKind, OfferLifecycle, Rational, RemovalCause } from "@/app/tools/offer-lifetime/types";
import { formatSignedStroops, formatStroops } from "@/app/tools/offer-lifetime/lib/amounts";
import { formatRational } from "@/app/tools/offer-lifetime/lib/prices";

export function formatAsset(asset?: AssetIdentity): string {
  if (!asset) return "asset pair unavailable";
  return asset.type === "native" ? "XLM (native)" : `${asset.code} · ${asset.issuer}`;
}

export function formatAssetPair(selling?: AssetIdentity, buying?: AssetIdentity): string {
  return `${formatAsset(selling)} → ${formatAsset(buying)}`;
}

export function formatAmount(stroops?: bigint): string {
  return stroops === undefined ? "amount unavailable" : formatStroops(stroops);
}

export function formatAmountDelta(stroops?: bigint): string {
  return stroops === undefined ? "no prior amount" : formatSignedStroops(stroops);
}

export function formatPrice(price?: Rational, decimal?: string): string {
  if (price) return formatRational(price);
  if (decimal) return decimal;
  return "price unavailable";
}

export function formatKind(kind: OfferEventKind): string {
  if (kind === "offer_created") return "created";
  if (kind === "offer_updated") return "amended";
  if (kind === "offer_removed") return "retired";
  return "trade";
}

export function formatRemoval(cause: RemovalCause): string {
  return cause === "not_removed" ? "still open in this window" : "removed; fill not proven";
}

export function formatGroupTitle(group: OfferLifecycle): string {
  return `${group.seller} · offer ${group.offerId}`;
}

export function formatSourceRef(row: number, sourceId?: string): string {
  return sourceId ? `row ${row} · ${sourceId}` : `row ${row}`;
}
