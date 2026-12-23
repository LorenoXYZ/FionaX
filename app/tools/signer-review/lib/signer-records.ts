import { MAX_WEIGHT } from "@/app/tools/signer-review/lib/limits";
import { isSignerType, parseAccountId, parseSignerKey } from "@/app/tools/signer-review/lib/identity";
import type { FieldIssue, SignerRecord } from "@/app/tools/signer-review/types";

function asObject(raw: unknown, path: string): { ok: true; row: Record<string, unknown> } | { ok: false; issue: FieldIssue } {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return { ok: false, issue: { path, message: "Each signer row must be an object." } };
  }
  return { ok: true, row: raw as Record<string, unknown> };
}

/** Parse one signer-list row. Weight is optional and must be an integer when present. */
export function parseSignerRecord(raw: unknown, row: number): { ok: true; record: SignerRecord; incomplete: boolean } | { ok: false; issues: FieldIssue[] } {
  const path = `signers[${row}]`;
  const object = asObject(raw, path);
  if (!object.ok) return { ok: false, issues: [object.issue] };

  const issues: FieldIssue[] = [];
  const typeValue = object.row.type;
  if (!isSignerType(typeValue)) {
    issues.push({ path: `${path}.type`, message: "Use ed25519_public_key, sha256_hash, preauth_tx, or ed25519_signed_payload." });
  }

  const account = parseAccountId(object.row.account, `${path}.account`);
  if (!account.ok) issues.push(account.issue);

  const key = isSignerType(typeValue)
    ? parseSignerKey(object.row.key, typeValue, `${path}.key`)
    : { ok: false as const, issue: { path: `${path}.key`, message: "Fix the signer type before the key can be checked." } };
  if (!key.ok) issues.push(key.issue);

  let weight: number | null = null;
  let incomplete = false;
  if (object.row.weight === undefined || object.row.weight === null) {
    incomplete = true;
  } else if (!Number.isInteger(object.row.weight) || (object.row.weight as number) < 0 || (object.row.weight as number) > MAX_WEIGHT) {
    issues.push({ path: `${path}.weight`, message: "Weight must be an integer from 0 to 255." });
  } else {
    weight = object.row.weight as number;
  }

  if (issues.length > 0 || !account.ok || !key.ok || !isSignerType(typeValue)) {
    return { ok: false, issues };
  }

  return {
    ok: true,
    incomplete,
    record: { row, account: account.account, key: key.key, type: typeValue, weight }
  };
}
