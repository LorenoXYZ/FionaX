import { Asset, StrKey } from "@stellar/stellar-sdk";
import type { IssuedAsset, IssuedAssetType } from "@/app/tools/holder-concentration/types";

const CODE4 = /^[a-zA-Z0-9]{1,4}$/;
const CODE12 = /^[a-zA-Z0-9]{5,12}$/;

export function assetKey(asset: IssuedAsset): string {
  return `${asset.type}:${asset.code}:${asset.issuer}`;
}

export function formatAssetLabel(asset: IssuedAsset): string {
  return `${asset.code}:${asset.issuer}`;
}

function readType(value: unknown): IssuedAssetType | "native" | null {
  if (value === "credit_alphanum4" || value === "credit_alphanum12" || value === "native") return value;
  return null;
}

export function parseIssuedAsset(raw: unknown): { ok: true; asset: IssuedAsset } | { ok: false; field: string; message: string } {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return { ok: false, field: "asset", message: "Asset identity must be an object with type, code and issuer." };
  }
  const row = raw as Record<string, unknown>;
  const type = readType(row.asset_type ?? row.type);
  if (type === "native") {
    return { ok: false, field: "asset.asset_type", message: "Native XLM has no issuer and is not an issued trustline asset." };
  }
  if (type !== "credit_alphanum4" && type !== "credit_alphanum12") {
    return { ok: false, field: "asset.asset_type", message: "Use credit_alphanum4 or credit_alphanum12." };
  }

  const code = row.asset_code ?? row.code;
  const issuer = row.asset_issuer ?? row.issuer;
  const codeOk = type === "credit_alphanum4" ? typeof code === "string" && CODE4.test(code) : typeof code === "string" && CODE12.test(code);
  if (!codeOk) {
    return {
      ok: false,
      field: "asset.asset_code",
      message: type === "credit_alphanum4" ? "Alphanum4 codes are 1–4 letters or digits." : "Alphanum12 codes are 5–12 letters or digits."
    };
  }
  if (typeof issuer !== "string" || !StrKey.isValidEd25519PublicKey(issuer)) {
    return { ok: false, field: "asset.asset_issuer", message: "Issuer must be a valid G account ID. Secret seeds are rejected." };
  }
  try {
    new Asset(code as string, issuer);
  } catch {
    return { ok: false, field: "asset", message: "Asset code and issuer failed Stellar SDK validation." };
  }
  return { ok: true, asset: { type, code: code as string, issuer } };
}

export function parseRowAsset(row: Record<string, unknown>, sourceRow: number): { ok: true; asset: IssuedAsset } | { ok: false; field: string; message: string } {
  const parsed = parseIssuedAsset({
    asset_type: row.asset_type ?? row.type,
    asset_code: row.asset_code ?? row.code,
    asset_issuer: row.asset_issuer ?? row.issuer
  });
  if (parsed.ok) return parsed;
  return { ok: false, field: `records[${sourceRow}].${parsed.field.replace(/^asset\./, "")}`, message: parsed.message };
}

export function sameFullAsset(left: IssuedAsset, right: IssuedAsset): boolean {
  return assetKey(left) === assetKey(right);
}
