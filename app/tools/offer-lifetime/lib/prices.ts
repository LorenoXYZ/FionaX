import type { Rational } from "@/app/tools/offer-lifetime/types";
import { OfferLifetimeFailure } from "@/app/tools/offer-lifetime/lib/offerLifetime.errors";
import { MAX_PRICE_PART } from "@/app/tools/offer-lifetime/lib/limits";

const DECIMAL_PATTERN = /^(?:0|[1-9]\d*)(?:\.\d{1,7})?$/;

function parsePart(value: unknown, field: string): bigint {
  if ((typeof value !== "number" || !Number.isSafeInteger(value)) && (typeof value !== "string" || !/^[0-9]+$/.test(value))) {
    throw new OfferLifetimeFailure("malformed_data", `${field} must be an exact positive integer.`, field);
  }
  const part = BigInt(value);
  if (part <= 0n || part > MAX_PRICE_PART) {
    throw new OfferLifetimeFailure("malformed_data", `${field} must be a positive 32-bit integer.`, field);
  }
  return part;
}

export function parsePriceR(raw: unknown): Rational {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    throw new OfferLifetimeFailure("malformed_data", "price_r must contain n and d.", "price_r");
  }
  const row = raw as Record<string, unknown>;
  return { n: parsePart(row.n, "price_r.n"), d: parsePart(row.d, "price_r.d") };
}

export function parsePriceDecimal(raw: unknown): string {
  if (typeof raw !== "string" || !DECIMAL_PATTERN.test(raw)) {
    throw new OfferLifetimeFailure("malformed_data", "price must be a non-negative decimal string with at most seven places.", "price");
  }
  return raw;
}

export function readPrice(row: Record<string, unknown>): { price?: Rational; priceDecimal?: string } {
  const price = row.price_r !== undefined ? parsePriceR(row.price_r) : undefined;
  const priceDecimal = row.price !== undefined ? parsePriceDecimal(row.price) : undefined;
  return { price, priceDecimal };
}

export function pricesEqual(
  left?: Rational,
  leftDecimal?: string,
  right?: Rational,
  rightDecimal?: string
): boolean | undefined {
  if (left && right) return left.n * right.d === right.n * left.d;
  if (leftDecimal && rightDecimal) return leftDecimal === rightDecimal;
  return undefined;
}

export function formatRational(price: Rational): string {
  return `${price.n}/${price.d}`;
}
