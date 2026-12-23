import { Asset, StrKey } from "@stellar/stellar-sdk";
import { FundingLineageFailure, type AssetIdentity } from "../types";

/**
 * Preserve native XLM by default. When a pasted record carries issued-asset
 * fields, keep the exact code and issuer instead of rewriting them.
 */
export function parseAssetIdentity(row: Record<string, unknown>, index: number): AssetIdentity {
  const type = row.asset_type;
  if (type === undefined || type === null || type === "native") {
    if (row.asset_code !== undefined || row.asset_issuer !== undefined) {
      throw new FundingLineageFailure("malformed_data", "Native funding records cannot include an asset issuer.", [
        { row: index, field: "asset_issuer", message: "Remove asset_code and asset_issuer for native XLM create_account rows." }
      ]);
    }
    return { type: "native" };
  }
  if (type !== "credit_alphanum4" && type !== "credit_alphanum12") {
    throw new FundingLineageFailure("unsupported_variant", "Only native and credit asset identities are preserved.", [
      { row: index, field: "asset_type", message: "Use native, credit_alphanum4, or credit_alphanum12." }
    ]);
  }
  const code = row.asset_code;
  const issuer = row.asset_issuer;
  const limit = type === "credit_alphanum4" ? 4 : 12;
  if (typeof code !== "string" || !new RegExp(`^[a-zA-Z0-9]{1,${limit}}$`).test(code) || (type === "credit_alphanum12" && code.length <= 4)) {
    throw new FundingLineageFailure("malformed_data", "Issued asset code is incomplete.", [
      { row: index, field: "asset_code", message: `Supply a 1-${limit} character asset code.` }
    ]);
  }
  if (typeof issuer !== "string" || !StrKey.isValidEd25519PublicKey(issuer)) {
    throw new FundingLineageFailure("malformed_data", "Issued asset issuer must be a public G account.", [
      { row: index, field: "asset_issuer", message: "Preserve the exact issuer public key." }
    ]);
  }
  try {
    new Asset(code, issuer);
  } catch {
    throw new FundingLineageFailure("malformed_data", "Issued asset identity is invalid.", [
      { row: index, field: "asset_code", message: "Asset code and issuer failed SDK validation." }
    ]);
  }
  return { type, code, issuer };
}
