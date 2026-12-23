import { Asset, StrKey } from "@stellar/stellar-sdk";
import { JournalFailure } from "@/app/tools/issuer-journal/lib/issuerJournal.errors";
import type { IssuedAssetType, SelectedAsset } from "@/app/tools/issuer-journal/types";

const CODE4 = /^[a-zA-Z0-9]{1,4}$/;
const CODE12 = /^[a-zA-Z0-9]{5,12}$/;

export function isPublicAccount(value: unknown): value is string {
  return typeof value === "string" && StrKey.isValidEd25519PublicKey(value);
}

export function inferAssetType(code: string): IssuedAssetType | undefined {
  if (CODE4.test(code)) return "credit_alphanum4";
  if (CODE12.test(code)) return "credit_alphanum12";
  return undefined;
}

export function parseSelectedAsset(typeRaw: unknown, codeRaw: unknown, issuerRaw: unknown): SelectedAsset {
  if (typeRaw === "native" || codeRaw === "XLM") {
    throw new JournalFailure("unsupported_variant", "Native XLM has no classic issuer journal.", [
      { field: "asset_type", message: "Choose an issued credit_alphanum4 or credit_alphanum12 asset." }
    ]);
  }
  if (typeof codeRaw !== "string" || !codeRaw) {
    throw new JournalFailure("invalid_input", "Enter the selected asset code.", [{ field: "asset_code", message: "Asset code is required." }]);
  }
  const inferred = inferAssetType(codeRaw);
  if (!inferred) {
    throw new JournalFailure("invalid_input", "Asset code must be 1–12 alphanumeric characters.", [{ field: "asset_code", message: "Use a 1–12 character alphanumeric asset code." }]);
  }
  const type = typeRaw === undefined || typeRaw === null || typeRaw === "" ? inferred : typeRaw;
  if (type !== "credit_alphanum4" && type !== "credit_alphanum12") {
    throw new JournalFailure("unsupported_variant", "Only credit_alphanum4 and credit_alphanum12 assets are supported.", [
      { field: "asset_type", message: "Use credit_alphanum4 or credit_alphanum12." }
    ]);
  }
  if (type === "credit_alphanum4" && !CODE4.test(codeRaw)) {
    throw new JournalFailure("invalid_input", "credit_alphanum4 codes are 1–4 characters.", [{ field: "asset_code", message: "credit_alphanum4 codes are 1–4 characters." }]);
  }
  if (type === "credit_alphanum12" && !CODE12.test(codeRaw)) {
    throw new JournalFailure("invalid_input", "credit_alphanum12 codes are 5–12 characters.", [{ field: "asset_code", message: "credit_alphanum12 codes are 5–12 characters." }]);
  }
  if (!isPublicAccount(issuerRaw)) {
    throw new JournalFailure("invalid_input", "Enter a valid public G… issuer. Secret seeds are rejected.", [
      { field: "asset_issuer", message: "Use a public G… issuer account ID." }
    ]);
  }
  try {
    new Asset(codeRaw, issuerRaw);
  } catch {
    throw new JournalFailure("invalid_input", "The selected asset identity is invalid.", [{ field: "asset_code", message: "Asset code and issuer did not form a valid Stellar asset." }]);
  }
  return { type, code: codeRaw, issuer: issuerRaw };
}

export function parseRowAsset(row: Record<string, unknown>): SelectedAsset | { type: "native" } | undefined {
  const type = row.asset_type;
  if (type === undefined && row.asset_code === undefined && row.asset_issuer === undefined) return undefined;
  if (type === "native") {
    if (row.asset_code !== undefined || row.asset_issuer !== undefined) {
      throw new JournalFailure("malformed_data", "Native assets cannot include a code or issuer.", [{ field: "asset_type", message: "Native rows cannot declare asset_code or asset_issuer." }]);
    }
    return { type: "native" };
  }
  if (type !== "credit_alphanum4" && type !== "credit_alphanum12") {
    throw new JournalFailure("malformed_data", "Payment asset_type must be native, credit_alphanum4 or credit_alphanum12.", [
      { field: "asset_type", message: "Unsupported or missing asset_type." }
    ]);
  }
  return parseSelectedAsset(type, row.asset_code, row.asset_issuer);
}

export function sameIssuedAsset(left: SelectedAsset, right: SelectedAsset): boolean {
  return left.type === right.type && left.code === right.code && left.issuer === right.issuer;
}

export function assetLabel(asset: SelectedAsset): string {
  return `${asset.code}:${asset.issuer}`;
}
