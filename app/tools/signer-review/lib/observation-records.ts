import { isSignerType, parseAccountId, parseSignerKey } from "@/app/tools/signer-review/lib/identity";
import { parseInstant } from "@/app/tools/signer-review/lib/time";
import type { FieldIssue, ObservationRecord } from "@/app/tools/signer-review/types";

function asObject(raw: unknown, path: string): { ok: true; row: Record<string, unknown> } | { ok: false; issue: FieldIssue } {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return { ok: false, issue: { path, message: "Each observation row must be an object." } };
  }
  return { ok: true, row: raw as Record<string, unknown> };
}

/** Parse one usage-export row. Missing observed_at is incomplete evidence, not a join hit. */
export function parseObservationRecord(
  raw: unknown,
  row: number
): { ok: true; record: ObservationRecord | null; incomplete?: FieldIssue } | { ok: false; issues: FieldIssue[] } {
  const path = `observations[${row}]`;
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

  const observedRaw = object.row.observed_at ?? object.row.observedAt;
  let observedAt: string | null = null;
  let incomplete: FieldIssue | undefined;
  if (observedRaw === undefined || observedRaw === null || observedRaw === "") {
    incomplete = { path: `${path}.observed_at`, message: "Observation is missing observed_at, so it cannot be joined." };
  } else {
    const parsed = parseInstant(observedRaw, `${path}.observed_at`);
    if (!parsed.ok) issues.push(parsed.issue);
    else observedAt = parsed.value.iso;
  }

  let sourceId: string | null = null;
  const sourceRaw = object.row.id ?? object.row.source_id ?? object.row.tx;
  if (sourceRaw !== undefined && sourceRaw !== null) {
    if (typeof sourceRaw !== "string" || !sourceRaw.trim()) {
      issues.push({ path: `${path}.id`, message: "Observation id must be a non-empty string when present." });
    } else {
      sourceId = sourceRaw.trim();
    }
  }

  if (issues.length > 0 || !account.ok || !key.ok || !isSignerType(typeValue)) {
    return { ok: false, issues };
  }

  if (!observedAt) {
    return { ok: true, record: null, incomplete };
  }

  return {
    ok: true,
    record: {
      row,
      account: account.account,
      key: key.key,
      type: typeValue,
      observedAt,
      sourceId
    }
  };
}
