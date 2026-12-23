import { parseSelectedAsset } from "@/app/tools/issuer-journal/lib/asset-identity";
import { fieldError, JournalFailure, toToolError } from "@/app/tools/issuer-journal/lib/issuerJournal.errors";
import { exceedsCharacterBound, exceedsRowBound, MAX_CHARACTERS, MAX_ROWS } from "@/app/tools/issuer-journal/lib/input-bounds";
import { containsSecretSeed } from "@/app/tools/issuer-journal/lib/secret-guard";
import type { InputSource, IssuerJournalError, IssuerJournalInput, StellarNetworkName } from "@/app/tools/issuer-journal/types";

type Validation = { ok: true; input: IssuerJournalInput } | { ok: false; error: IssuerJournalError };

function asNetwork(value: unknown): StellarNetworkName {
  if (value === undefined || value === null || value === "") return "unspecified";
  if (value === "testnet" || value === "mainnet") return value;
  throw fieldError("invalid_input", "network", "Network must be testnet or mainnet when present.");
}

function extractRecords(value: unknown): { records: unknown[]; source: InputSource; envelope?: Record<string, unknown> } {
  if (Array.isArray(value)) return { records: value, source: "array" };
  if (!value || typeof value !== "object") {
    throw fieldError("unsupported_variant", "operations", "Paste a JSON array, a Horizon page, or an envelope with operations.");
  }
  const envelope = value as Record<string, unknown>;
  if (Array.isArray(envelope.operations)) return { records: envelope.operations, source: "envelope", envelope };
  const embedded = envelope._embedded;
  if (embedded && typeof embedded === "object" && Array.isArray((embedded as { records?: unknown }).records)) {
    return { records: (embedded as { records: unknown[] }).records, source: "horizon_page", envelope };
  }
  throw fieldError("unsupported_variant", "operations", "Expected operations, a Horizon _embedded.records page, or a payment array.");
}

function readAsset(envelope: Record<string, unknown> | undefined, fallback?: { assetType?: string; assetCode?: string; assetIssuer?: string }) {
  const nested = envelope?.asset && typeof envelope.asset === "object" ? (envelope.asset as Record<string, unknown>) : undefined;
  const type = nested?.type ?? nested?.asset_type ?? envelope?.asset_type ?? fallback?.assetType;
  const code = nested?.code ?? nested?.asset_code ?? envelope?.asset_code ?? fallback?.assetCode;
  const issuer = nested?.issuer ?? nested?.asset_issuer ?? envelope?.asset_issuer ?? fallback?.assetIssuer;
  return parseSelectedAsset(type, code, issuer);
}

export interface FormFields {
  assetType?: string;
  assetCode?: string;
  assetIssuer?: string;
  network?: string;
}

/** Validate pasted public JSON and selected asset fields. No network requests. */
export function validateIssuerJournalInput(raw: string, fields: FormFields = {}): Validation {
  if (exceedsCharacterBound(raw)) {
    return { ok: false, error: { code: "too_large", message: `Input exceeds ${MAX_CHARACTERS} characters.`, fields: [{ field: "operations", message: `Paste at most ${MAX_CHARACTERS} characters.` }] } };
  }
  if (containsSecretSeed(raw) || containsSecretSeed(fields.assetIssuer ?? "") || containsSecretSeed(fields.assetCode ?? "")) {
    return { ok: false, error: { code: "secret_rejected", message: "Secret seeds are not accepted.", fields: [{ field: "operations", message: "Remove secret seeds. Public G… accounts and Horizon JSON only." }] } };
  }
  if (!raw.trim()) {
    return { ok: false, error: { code: "invalid_input", message: "Paste Horizon payment JSON first.", fields: [{ field: "operations", message: "Paste an envelope, Horizon page or payment array." }] } };
  }

  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch {
    return { ok: false, error: { code: "malformed_data", message: "Paste valid JSON.", fields: [{ field: "operations", message: "The pasted text is not valid JSON." }] } };
  }

  try {
    const extracted = extractRecords(value);
    if (exceedsRowBound(extracted.records.length)) {
      throw fieldError("too_large", "operations", `A batch may contain at most ${MAX_ROWS} payment rows.`);
    }
    if (extracted.records.length === 0) {
      throw fieldError("invalid_input", "operations", "No payment records were supplied.");
    }
    const network = asNetwork(extracted.envelope?.network ?? fields.network);
    const asset = readAsset(extracted.envelope, fields);
    return { ok: true, input: { network, asset, records: extracted.records, source: extracted.source } };
  } catch (error) {
    if (error instanceof JournalFailure) return { ok: false, error: toToolError(error) };
    return { ok: false, error: toToolError(error) };
  }
}
