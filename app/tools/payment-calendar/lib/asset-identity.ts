import { StrKey } from "@stellar/stellar-sdk";
import type { AssetType } from "../types";

export interface AssetIdentity {
  assetType: AssetType;
  assetCode: string;
  assetIssuer: string;
  key: string;
}

/** Preserve asset type, code, and issuer exactly. Native XLM has an empty issuer. */
export function readAssetIdentity(record: Record<string, unknown>): AssetIdentity | { error: string; field: string } {
  const type = record.asset_type;
  if (type === "native") {
    return { assetType: "native", assetCode: "XLM", assetIssuer: "", key: "native" };
  }
  if (type !== "credit_alphanum4" && type !== "credit_alphanum12") {
    return { error: "asset_type must be native, credit_alphanum4, or credit_alphanum12.", field: "asset_type" };
  }
  const max = type === "credit_alphanum4" ? 4 : 12;
  const code = record.asset_code;
  const issuer = record.asset_issuer;
  if (typeof code !== "string" || !new RegExp(`^[A-Za-z0-9]{1,${max}}$`).test(code)) {
    return { error: "asset_code is missing or not a valid issued-asset code.", field: "asset_code" };
  }
  if (typeof issuer !== "string" || !StrKey.isValidEd25519PublicKey(issuer)) {
    return { error: "asset_issuer is missing or not a public G… account.", field: "asset_issuer" };
  }
  return {
    assetType: type,
    assetCode: code,
    assetIssuer: issuer,
    key: `${type}:${code}:${issuer}`
  };
}

export function formatAssetLabel(asset: { assetCode: string; assetIssuer: string }): string {
  return asset.assetIssuer ? `${asset.assetCode}:${asset.assetIssuer}` : asset.assetCode;
}
