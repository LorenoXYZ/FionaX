import { Asset, StrKey } from "@stellar/stellar-sdk";
import type { AssetIdentity } from "@/app/tools/offer-lifetime/types";
import { OfferLifetimeFailure } from "@/app/tools/offer-lifetime/lib/offerLifetime.errors";

function asRecord(value: unknown): Record<string, unknown> | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  return value as Record<string, unknown>;
}

export function assetKey(asset: AssetIdentity): string {
  return asset.type === "native" ? "native" : `${asset.type}:${asset.code}:${asset.issuer}`;
}

export function parseAssetIdentity(
  type: unknown,
  code: unknown,
  issuer: unknown,
  field: string
): AssetIdentity {
  if (type === "native") {
    if (code !== undefined || issuer !== undefined) {
      throw new OfferLifetimeFailure("malformed_data", `${field} native assets cannot include a code or issuer.`, field);
    }
    return { type: "native", key: "native" };
  }
  if (type !== "credit_alphanum4" && type !== "credit_alphanum12") {
    throw new OfferLifetimeFailure("unsupported_variant", `${field} supports native, credit_alphanum4 and credit_alphanum12 only.`, field);
  }
  const limit = type === "credit_alphanum4" ? 4 : 12;
  if (typeof code !== "string" || !new RegExp(`^[a-zA-Z0-9]{1,${limit}}$`).test(code) || (type === "credit_alphanum12" && code.length <= 4)) {
    throw new OfferLifetimeFailure("malformed_data", `${field} asset code is missing or invalid.`, field);
  }
  if (typeof issuer !== "string" || !StrKey.isValidEd25519PublicKey(issuer)) {
    throw new OfferLifetimeFailure("malformed_data", `${field} asset issuer must be a public G-address.`, field);
  }
  try {
    new Asset(code, issuer);
  } catch {
    throw new OfferLifetimeFailure("malformed_data", `${field} asset identity is invalid.`, field);
  }
  const identity: AssetIdentity = { type, code, issuer, key: "" };
  identity.key = assetKey(identity);
  return identity;
}

export function parseAssetObject(value: unknown, field: string): AssetIdentity {
  const row = asRecord(value);
  if (!row) throw new OfferLifetimeFailure("malformed_data", `${field} must be an asset object.`, field);
  return parseAssetIdentity(row.asset_type, row.asset_code, row.asset_issuer, field);
}

export function readAssetPair(row: Record<string, unknown>): { selling?: AssetIdentity; buying?: AssetIdentity } {
  let selling: AssetIdentity | undefined;
  let buying: AssetIdentity | undefined;

  if (row.selling !== undefined) selling = parseAssetObject(row.selling, "selling");
  else if (row.selling_asset_type !== undefined) {
    selling = parseAssetIdentity(row.selling_asset_type, row.selling_asset_code, row.selling_asset_issuer, "selling");
  }

  if (row.buying !== undefined) buying = parseAssetObject(row.buying, "buying");
  else if (row.buying_asset_type !== undefined) {
    buying = parseAssetIdentity(row.buying_asset_type, row.buying_asset_code, row.buying_asset_issuer, "buying");
  }

  if (!selling && row.sold_asset_type !== undefined) {
    selling = parseAssetIdentity(row.sold_asset_type, row.sold_asset_code, row.sold_asset_issuer, "sold");
  }
  if (!buying && row.bought_asset_type !== undefined) {
    buying = parseAssetIdentity(row.bought_asset_type, row.bought_asset_code, row.bought_asset_issuer, "bought");
  }

  if (selling && buying && selling.key === buying.key) {
    throw new OfferLifetimeFailure("malformed_data", "Selling and buying assets must be different.", "selling");
  }
  return { selling, buying };
}

export function sameAssetPair(
  leftSelling?: AssetIdentity,
  leftBuying?: AssetIdentity,
  rightSelling?: AssetIdentity,
  rightBuying?: AssetIdentity
): boolean {
  if (!leftSelling || !leftBuying || !rightSelling || !rightBuying) return true;
  return leftSelling.key === rightSelling.key && leftBuying.key === rightBuying.key;
}
