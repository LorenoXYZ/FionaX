import { containsSecretSeed, isPublicAccountId } from "./lib/addresses";
import { MAX_ACCOUNTS, MAX_INPUT_CHARS, MAX_OPERATIONS, MAX_ROOTS } from "./lib/limits";
import { isNetworkName, resolveNetwork } from "./lib/network";
import { FundingLineageFailure, type FieldIssue, type FundingLineageInput, type StellarNetworkName } from "./types";

export interface FormValues {
  raw: string;
  account: string;
  network: string;
}

function fail(code: FundingLineageFailure["code"], message: string, issues: FieldIssue[] = []): never {
  throw new FundingLineageFailure(code, message, issues);
}

function asRecord(value: unknown): Record<string, unknown> | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  return value as Record<string, unknown>;
}

function readRoots(value: unknown): string[] {
  if (value === undefined || value === null) return [];
  if (!Array.isArray(value)) {
    fail("malformed_data", "roots must be an array of public account IDs.", [
      { field: "roots", message: "Supply an array of G addresses or omit the field." }
    ]);
  }
  if (value.length > MAX_ROOTS) {
    fail("too_large", "Too many declared root accounts.", [
      { field: "roots", message: `At most ${MAX_ROOTS} roots are accepted.` }
    ]);
  }
  const roots: string[] = [];
  value.forEach((entry, index) => {
    if (typeof entry !== "string" || !isPublicAccountId(entry)) {
      fail("invalid_input", "A declared root is not a public account ID.", [
        { field: `roots[${index}]`, message: "Each root must be a checksum-valid G address." }
      ]);
    }
    roots.push(entry);
  });
  return roots;
}

function extractRecords(parsed: unknown): { records: unknown[]; source: FundingLineageInput["source"]; document: Record<string, unknown> | null } {
  if (Array.isArray(parsed)) {
    return { records: parsed, source: "array", document: null };
  }
  const document = asRecord(parsed);
  if (!document) {
    fail("malformed_data", "Paste a JSON object or an array of create_account operations.", [
      { field: "json", message: "Expected an object, an array, or a Horizon page." }
    ]);
  }
  if (Array.isArray(document.operations)) {
    return { records: document.operations, source: "document", document };
  }
  const embedded = asRecord(document._embedded);
  if (embedded && Array.isArray(embedded.records)) {
    return { records: embedded.records, source: "horizon_page", document };
  }
  fail("unsupported_variant", "Expected operations or a Horizon page with _embedded.records.", [
    { field: "operations", message: "Provide an operations array or a Horizon _embedded.records page." }
  ]);
}

/**
 * Bound and validate pasted public input before any graph is built.
 * Size and secret checks run before JSON.parse.
 */
export function validateFundingLineageInput(values: FormValues): FundingLineageInput {
  const raw = values.raw;
  if (raw.length > MAX_INPUT_CHARS) {
    fail("too_large", "Input exceeds 128,000 characters.", [
      { field: "json", message: "Split the paste or remove unused Horizon metadata." }
    ]);
  }
  if (containsSecretSeed(raw) || containsSecretSeed(values.account)) {
    fail("secret_rejected", "Secret seeds are not accepted.", [
      { field: "json", message: "Remove any S… secret seed. Only public records are processed." }
    ]);
  }

  const account = values.account.trim();
  if (!account) {
    fail("invalid_input", "Enter the account whose funding you want to trace.", [
      { field: "account", message: "A selected public G account is required." }
    ]);
  }
  if (!isPublicAccountId(account)) {
    fail("invalid_input", "The selected account is not a valid public G address.", [
      { field: "account", message: "Enter a checksum-valid Ed25519 public key." }
    ]);
  }
  if (!isNetworkName(values.network)) {
    fail("unsupported_variant", "Choose testnet or mainnet.", [
      { field: "network", message: "Network must be testnet or mainnet." }
    ]);
  }

  const trimmed = raw.trim();
  if (!trimmed) {
    fail("invalid_input", "Paste create_account operations first.", [
      { field: "json", message: "The operations paste is empty." }
    ]);
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(trimmed);
  } catch {
    fail("malformed_data", "Paste valid JSON.", [
      { field: "json", message: "The paste is not valid JSON." }
    ]);
  }

  const extracted = extractRecords(parsed);
  if (extracted.records.length > MAX_OPERATIONS) {
    fail("too_large", "A paste may contain at most 100 operations.", [
      { field: "operations", message: `Found ${extracted.records.length} rows; the limit is ${MAX_OPERATIONS}.` }
    ]);
  }

  const document = extracted.document;
  let network: StellarNetworkName = values.network;
  let roots: string[] = [];
  if (document) {
    if (document.account !== undefined) {
      if (typeof document.account !== "string" || document.account !== account) {
        fail("invalid_input", "The selected account does not match the account field in the JSON.", [
          { field: "account", message: "Use the same public account in the form and in the pasted document." }
        ]);
      }
    }
    if (document.network !== undefined || document.network_passphrase !== undefined) {
      network = resolveNetwork(document.network ?? values.network, document.network_passphrase);
      if (network !== values.network) {
        fail("invalid_input", "The form network does not match the pasted network identity.", [
          { field: "network", message: `Pasted data declares ${network}.` }
        ]);
      }
    }
    roots = readRoots(document.roots);
    if (Array.isArray(document.accounts) && document.accounts.length > MAX_ACCOUNTS) {
      fail("too_large", "The declared account set is too large.", [
        { field: "accounts", message: `At most ${MAX_ACCOUNTS} accounts are accepted.` }
      ]);
    }
  }

  return {
    network,
    account,
    roots,
    records: extracted.records,
    source: extracted.source
  };
}
