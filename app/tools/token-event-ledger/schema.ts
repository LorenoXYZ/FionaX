import { copy } from "@/app/tools/token-event-ledger/copy";
import { exceedsCharacterLimit, exceedsEventLimit } from "@/app/tools/token-event-ledger/lib/input-bounds";
import { containsSecretKey } from "@/app/tools/token-event-ledger/lib/secret-guard";
import type { ParsedLedgerInput, TokenEventLedgerError } from "@/app/tools/token-event-ledger/types";

function fail(
  code: TokenEventLedgerError["code"],
  message: string,
  refs?: string[]
): { ok: false; error: TokenEventLedgerError } {
  return { ok: false, error: { code, message, refs } };
}

function readOptionalString(value: unknown): string | null {
  return typeof value === "string" && value.trim() ? value.trim() : null;
}

function eventRowsFrom(value: unknown): unknown[] | null {
  if (Array.isArray(value)) return value;
  if (!value || typeof value !== "object") return null;
  const root = value as Record<string, unknown>;
  if (Array.isArray(root.events)) return root.events;
  if (Array.isArray(root.records)) return root.records;
  if (root.events && typeof root.events === "object" && !Array.isArray(root.events)) {
    const nested = root.events as Record<string, unknown>;
    if (Array.isArray(nested.records)) return nested.records;
  }
  return null;
}

export function validateTokenEventLedgerInput(
  raw: string
): { ok: true; parsed: ParsedLedgerInput } | { ok: false; error: TokenEventLedgerError } {
  if (containsSecretKey(raw)) {
    return fail("secret_key", copy.errors.secret_key);
  }
  if (exceedsCharacterLimit(raw)) {
    return fail("too_large", copy.errors.too_large);
  }
  const text = raw.trim();
  if (!text) {
    return fail("invalid_input", copy.errors.invalid_input);
  }

  let value: unknown;
  try {
    value = JSON.parse(text);
  } catch {
    return fail("malformed_data", "Paste valid JSON.", ["input"]);
  }

  if (Array.isArray(value)) {
    if (exceedsEventLimit(value.length)) return fail("too_large", copy.errors.too_large, ["events"]);
    return { ok: true, parsed: { events: value, account: null, network: null, source: "array" } };
  }

  if (!value || typeof value !== "object") {
    return fail("unsupported_variant", copy.errors.unsupported_variant, ["input"]);
  }

  const root = value as Record<string, unknown>;
  const account = readOptionalString(root.account) ?? readOptionalString(root.selectedAddress);
  const network = readOptionalString(root.network) ?? readOptionalString(root.networkPassphrase);

  if (Array.isArray(root.events)) {
    if (exceedsEventLimit(root.events.length)) return fail("too_large", copy.errors.too_large, ["events"]);
    return { ok: true, parsed: { events: root.events, account, network, source: "events" } };
  }

  if (Array.isArray(root.records)) {
    if (exceedsEventLimit(root.records.length)) return fail("too_large", copy.errors.too_large, ["records"]);
    return { ok: true, parsed: { events: root.records, account, network, source: "records" } };
  }

  if (root.events && typeof root.events === "object" && !Array.isArray(root.events)) {
    const nested = root.events as Record<string, unknown>;
    if (Array.isArray(nested.records)) {
      if (exceedsEventLimit(nested.records.length)) {
        return fail("too_large", copy.errors.too_large, ["events.records"]);
      }
      return { ok: true, parsed: { events: nested.records, account, network, source: "get_events" } };
    }
  }

  if (eventRowsFrom(value)) {
    return fail("unsupported_variant", copy.errors.unsupported_variant, ["input"]);
  }

  return fail("unsupported_variant", copy.errors.unsupported_variant, ["input"]);
}
