import { StrKey } from "@stellar/stellar-sdk";
import type {
  AssetIdentity,
  ExcludedEffect,
  FieldError,
  IndexedOfferGroup,
  NormalizedOfferEvent,
  OfferEventKind,
  OfferLifetimeRow
} from "@/app/tools/offer-lifetime/types";
import { OfferLifetimeFailure, fieldError } from "@/app/tools/offer-lifetime/lib/offerLifetime.errors";
import { parseAmount } from "@/app/tools/offer-lifetime/lib/amounts";
import { readAssetPair, sameAssetPair } from "@/app/tools/offer-lifetime/lib/assets";
import { readPrice } from "@/app/tools/offer-lifetime/lib/prices";
import { MAX_OFFER_ID } from "@/app/tools/offer-lifetime/lib/limits";
import { orderOfferEvents } from "@/app/tools/offer-lifetime/lib/order";

const OFFER_KINDS = new Set<OfferEventKind>(["offer_created", "offer_updated", "offer_removed", "trade"]);

function asRecord(value: unknown): Record<string, unknown> | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  return value as Record<string, unknown>;
}

export function mergeEffectFields(raw: unknown): Record<string, unknown> {
  const row = asRecord(raw);
  if (!row) throw new OfferLifetimeFailure("malformed_data", "Each effect must be a JSON object.");
  const details = asRecord(row.details);
  return details ? { ...details, ...row } : { ...row };
}

export function parseOfferId(raw: unknown): string {
  if (typeof raw === "number") {
    if (!Number.isSafeInteger(raw) || raw <= 0) {
      throw new OfferLifetimeFailure("malformed_data", "offer_id must be a positive integer that JSON can represent without rounding.", "offer_id");
    }
    raw = String(raw);
  }
  if (typeof raw !== "string" || !/^[1-9]\d{0,18}$/.test(raw) || BigInt(raw) > MAX_OFFER_ID) {
    throw new OfferLifetimeFailure("malformed_data", "offer_id must be a positive signed 64-bit integer string.", "offer_id");
  }
  return raw;
}

function parseAccount(raw: unknown, field: string): string {
  if (typeof raw !== "string" || !StrKey.isValidEd25519PublicKey(raw)) {
    throw new OfferLifetimeFailure("malformed_data", `${field} must be a public G-address.`, field);
  }
  return raw;
}

function optionalString(raw: unknown): string | undefined {
  return typeof raw === "string" && raw.trim() ? raw : undefined;
}

function parseKind(type: unknown): OfferEventKind | null {
  if (typeof type !== "string") return null;
  return OFFER_KINDS.has(type as OfferEventKind) ? (type as OfferEventKind) : null;
}

function parseOfferEvent(merged: Record<string, unknown>, source: OfferLifetimeRow, index: number): NormalizedOfferEvent {
  const kind = parseKind(merged.type);
  if (!kind) throw new OfferLifetimeFailure("unsupported_variant", "This row is not an offer or trade effect.", "type");
  const account = parseAccount(merged.account, "account");
  const seller = merged.seller !== undefined ? parseAccount(merged.seller, "seller") : account;
  if (kind !== "trade" && seller !== account) {
    throw new OfferLifetimeFailure("malformed_data", "Offer create, update and remove effects must use the seller account.", "account");
  }
  const offerId = parseOfferId(merged.offer_id);
  const pair = readAssetPair(merged);
  const prices = kind === "trade" ? {} : readPrice(merged);
  const amount = merged.amount !== undefined && kind !== "trade" ? parseAmount(merged.amount, "amount") : undefined;
  const soldAmount = merged.sold_amount !== undefined ? parseAmount(merged.sold_amount, "sold_amount") : undefined;
  const boughtAmount = merged.bought_amount !== undefined ? parseAmount(merged.bought_amount, "bought_amount") : undefined;
  const network = optionalString(merged.network) ?? optionalString(merged.network_passphrase);

  return {
    index,
    row: source.row,
    group: source.group,
    id: optionalString(merged.id),
    pagingToken: optionalString(merged.paging_token),
    createdAt: optionalString(merged.created_at),
    account,
    seller,
    offerId,
    kind,
    selling: pair.selling,
    buying: pair.buying,
    amount,
    price: prices.price,
    priceDecimal: prices.priceDecimal,
    soldAmount,
    boughtAmount,
    network
  };
}

function retainPairs(events: NormalizedOfferEvent[]): { events: NormalizedOfferEvent[]; errors: FieldError[] } {
  const errors: FieldError[] = [];
  let selling: AssetIdentity | undefined;
  let buying: AssetIdentity | undefined;
  const retained = events.map((event) => {
    const nextSelling = event.selling ?? selling;
    const nextBuying = event.buying ?? buying;
    if (event.selling && event.buying && selling && buying && !sameAssetPair(selling, buying, event.selling, event.buying)) {
      errors.push(fieldError(event.row, "selling", "This version changes the asset pair for the same seller and offer ID.", event.group));
    }
    selling = nextSelling ?? selling;
    buying = nextBuying ?? buying;
    return { ...event, selling: nextSelling, buying: nextBuying };
  });
  return { events: retained, errors };
}

export function indexOfferEvents(rows: OfferLifetimeRow[]): {
  events: NormalizedOfferEvent[];
  groups: IndexedOfferGroup[];
  exclusions: ExcludedEffect[];
  rowErrors: FieldError[];
} {
  const events: NormalizedOfferEvent[] = [];
  const exclusions: ExcludedEffect[] = [];
  const rowErrors: FieldError[] = [];

  rows.forEach((source, index) => {
    try {
      const merged = mergeEffectFields(source.raw);
      const type = typeof merged.type === "string" ? merged.type : "unknown";
      if (!parseKind(merged.type)) {
        exclusions.push({
          row: source.row,
          group: source.group,
          type,
          reason: type === "unknown" ? "Row has no Horizon effect type." : `Effect type ${type} is not an offer lifetime event.`
        });
        return;
      }
      events.push(parseOfferEvent(merged, source, index));
    } catch (error) {
      if (error instanceof OfferLifetimeFailure) {
        rowErrors.push(fieldError(source.row, error.field, error.message, source.group));
        return;
      }
      rowErrors.push(fieldError(source.row, undefined, "Unable to parse this effect row.", source.group));
    }
  });

  const ordered = orderOfferEvents(events);
  const grouped = new Map<string, NormalizedOfferEvent[]>();
  for (const event of ordered) {
    const key = `${event.seller}:${event.offerId}`;
    const list = grouped.get(key) ?? [];
    list.push(event);
    grouped.set(key, list);
  }

  const groups: IndexedOfferGroup[] = [];
  for (const [key, groupEvents] of grouped) {
    const retained = retainPairs(groupEvents);
    rowErrors.push(...retained.errors);
    groups.push({
      key,
      seller: retained.events[0].seller,
      offerId: retained.events[0].offerId,
      events: retained.events
    });
  }

  groups.sort((left, right) => left.seller.localeCompare(right.seller) || left.offerId.localeCompare(right.offerId, undefined, { numeric: true }));
  return { events: ordered, groups, exclusions, rowErrors };
}
