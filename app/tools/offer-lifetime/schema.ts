import type { FieldError, InputSource, OfferLifetimeError, OfferLifetimeInput, OfferLifetimeRow } from "@/app/tools/offer-lifetime/types";
import { MAX_CHARACTERS, MAX_GROUPS, MAX_ROWS } from "@/app/tools/offer-lifetime/lib/limits";
import { containsSecretKey, rawTextContainsSecret } from "@/app/tools/offer-lifetime/lib/secrets";

type Validation = { ok: true; input: OfferLifetimeInput } | { ok: false; error: OfferLifetimeError };

function fail(code: OfferLifetimeError["code"], message: string, fieldErrors?: FieldError[]): Validation {
  return { ok: false, error: { code, message, fieldErrors } };
}

function asRecord(value: unknown): Record<string, unknown> | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  return value as Record<string, unknown>;
}

function looksLikeGroup(value: unknown): boolean {
  const row = asRecord(value);
  return !!row && Array.isArray(row.effects);
}

function flattenGroups(groups: unknown[]): { rows: OfferLifetimeRow[]; error?: OfferLifetimeError } {
  if (groups.length > MAX_GROUPS) {
    return { rows: [], error: { code: "too_large", message: `A batch may contain at most ${MAX_GROUPS} effect groups.` } };
  }
  const rows: OfferLifetimeRow[] = [];
  for (let groupIndex = 0; groupIndex < groups.length; groupIndex++) {
    const group = asRecord(groups[groupIndex]);
    if (!group || !Array.isArray(group.effects)) {
      return {
        rows: [],
        error: {
          code: "malformed_data",
          message: `Group ${groupIndex + 1} must be an object with an effects array.`,
          fieldErrors: [{ group: groupIndex + 1, field: "effects", message: "Expected an effects array." }]
        }
      };
    }
    group.effects.forEach((effect) => {
      const merged =
        effect && typeof effect === "object" && !Array.isArray(effect)
          ? {
              ...(effect as Record<string, unknown>),
              seller: (effect as Record<string, unknown>).seller ?? group.seller,
              offer_id: (effect as Record<string, unknown>).offer_id ?? group.offer_id,
              account: (effect as Record<string, unknown>).account ?? group.seller ?? group.account
            }
          : effect;
      rows.push({ raw: merged, row: rows.length + 1, group: groupIndex + 1 });
    });
  }
  return { rows };
}

function readNetwork(value: unknown): string | undefined {
  const row = asRecord(value);
  if (!row) return undefined;
  if (typeof row.network === "string" && row.network.trim()) return row.network.trim();
  const links = asRecord(row._links);
  const self = links ? asRecord(links.self) : null;
  const href = self && typeof self.href === "string" ? self.href : undefined;
  if (!href) return undefined;
  if (href.includes("horizon-testnet.stellar.org")) return "testnet";
  if (href.includes("horizon.stellar.org")) return "mainnet";
  return href;
}

export function validateOfferLifetimeInput(raw: string): Validation {
  if (!raw.trim()) return fail("invalid_input", "Paste ordered Horizon effect records first.");
  if (raw.length > MAX_CHARACTERS) return fail("too_large", `Input exceeds ${MAX_CHARACTERS.toLocaleString("en-US")} characters.`);
  if (rawTextContainsSecret(raw)) return fail("invalid_input", "Secret keys are not accepted. Paste public effect records only.");

  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch {
    return fail("malformed_data", "Paste valid JSON. Row references appear after the envelope parses.");
  }
  if (containsSecretKey(value)) return fail("invalid_input", "Secret keys are not accepted. Paste public effect records only.");

  let source: InputSource = "array";
  let records: unknown;
  const network = readNetwork(value);

  if (Array.isArray(value)) {
    if (value.length > 0 && value.every(looksLikeGroup)) {
      source = "effect_groups";
      const flattened = flattenGroups(value);
      if (flattened.error) return { ok: false, error: flattened.error };
      records = flattened.rows;
    } else if (value.some(looksLikeGroup)) {
      return fail("unsupported_variant", "Do not mix effect groups and bare effect records in one array.");
    } else {
      records = value.map((rawRow, index) => ({ raw: rawRow, row: index + 1 }));
    }
  } else {
    const object = asRecord(value);
    if (object && Array.isArray(object.groups)) {
      source = "effect_groups";
      const flattened = flattenGroups(object.groups);
      if (flattened.error) return { ok: false, error: flattened.error };
      records = flattened.rows;
    } else if (object && object._embedded && typeof object._embedded === "object") {
      source = "horizon_page";
      const embedded = asRecord(object._embedded);
      const pageRecords = embedded?.records;
      if (!Array.isArray(pageRecords)) {
        return fail("unsupported_variant", "Horizon pages must include _embedded.records.");
      }
      records = pageRecords.map((rawRow, index) => ({ raw: rawRow, row: index + 1 }));
    } else {
      return fail("unsupported_variant", "Expected an effect array, a Horizon page, or effect groups with seller and offer ID.");
    }
  }

  const rows = records as OfferLifetimeRow[];
  if (rows.length === 0) return fail("invalid_input", "No effect records were supplied.");
  if (rows.length > MAX_ROWS) return fail("too_large", `A batch may contain at most ${MAX_ROWS} effect records.`);
  return { ok: true, input: { source, rows, network } };
}
