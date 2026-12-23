import { StrKey } from "@stellar/stellar-sdk";
import { SIGNER_TYPES, type FieldIssue, type SignerType } from "@/app/tools/signer-review/types";
import { isSecretSeed } from "@/app/tools/signer-review/lib/secret-scan";

const HEX_32 = /^[0-9a-fA-F]{64}$/;

export function isSignerType(value: unknown): value is SignerType {
  return typeof value === "string" && (SIGNER_TYPES as readonly string[]).includes(value);
}

/** Exact join key. Account, type, and signer key must all match. */
export function identityKey(account: string, type: SignerType, key: string): string {
  return `${account}\u0000${type}\u0000${key}`;
}

export function parseAccountId(raw: unknown, path: string): { ok: true; account: string } | { ok: false; issue: FieldIssue } {
  if (typeof raw !== "string" || !raw.trim()) {
    return { ok: false, issue: { path, message: "Enter a public G… account ID." } };
  }
  const account = raw.trim();
  if (isSecretSeed(account)) {
    return { ok: false, issue: { path, message: "Secret seeds are rejected and are not stored." } };
  }
  if (!StrKey.isValidEd25519PublicKey(account)) {
    return { ok: false, issue: { path, message: "Account must be a valid public G… key." } };
  }
  return { ok: true, account };
}

function decodeHex(read: () => Uint8Array | Buffer): string | null {
  try {
    return Buffer.from(read()).toString("hex");
  } catch {
    return null;
  }
}

/** Validate and normalize a signer key for the declared type. */
export function parseSignerKey(
  raw: unknown,
  type: SignerType,
  path: string
): { ok: true; key: string } | { ok: false; issue: FieldIssue } {
  if (typeof raw !== "string" || !raw.trim()) {
    return { ok: false, issue: { path, message: "Enter the signer key for this type." } };
  }
  const key = raw.trim();
  if (isSecretSeed(key)) {
    return { ok: false, issue: { path, message: "Secret seeds are rejected and are not stored." } };
  }

  if (type === "ed25519_public_key") {
    if (!StrKey.isValidEd25519PublicKey(key)) {
      return { ok: false, issue: { path, message: "ed25519_public_key must be a valid public G… key." } };
    }
    return { ok: true, key };
  }

  if (type === "sha256_hash") {
    const normalized = HEX_32.test(key) ? key.toLowerCase() : decodeHex(() => StrKey.decodeSha256Hash(key));
    if (!normalized) {
      return { ok: false, issue: { path, message: "sha256_hash must be 64 hex characters or an X… strkey." } };
    }
    return { ok: true, key: normalized };
  }

  if (type === "preauth_tx") {
    const normalized = HEX_32.test(key) ? key.toLowerCase() : decodeHex(() => StrKey.decodePreAuthTx(key));
    if (!normalized) {
      return { ok: false, issue: { path, message: "preauth_tx must be 64 hex characters or a T… strkey." } };
    }
    return { ok: true, key: normalized };
  }

  if (!StrKey.isValidSignedPayload(key)) {
    return { ok: false, issue: { path, message: "ed25519_signed_payload must be a valid P… key." } };
  }
  return { ok: true, key };
}
