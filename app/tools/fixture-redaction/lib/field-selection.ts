import { StrKey } from "@stellar/stellar-sdk";
import type { Finding, RedactionRequest } from "../types";
import { escapePointer } from "./field-paths";
const memoKeys = new Set(["memo", "memo_text", "memo_value", "memo_id", "memo_hash", "memo_return"]);
const preserveKeys = new Set(["asset_issuer", "issuer", "network", "network_passphrase", "network_id"]);
export interface Selection { document: unknown; findings: Finding[]; foundPaths: Set<string>; preserved: string[] }
export function selectFields(input: RedactionRequest): Selection {
  const selected = new Set(input.fields);
  const foundPaths = new Set<string>();
  const findings: Finding[] = [];
  const preserved: string[] = [];
  const aliases = new Map<string, string>();
  function containsIdentity(value: unknown): boolean {
    if (Array.isArray(value)) return value.some(containsIdentity);
    if (value && typeof value === "object") return Object.entries(value).some(([name, child]) => preserveKeys.has(name.toLowerCase()) || containsIdentity(child));
    return false;
  }
  function visit(value: unknown, path: string, key: string): unknown {
    if (selected.has(path)) {
      for (const requested of selected) if (requested === path || requested.startsWith(`${path}/`)) foundPaths.add(requested);
      if (preserveKeys.has(key.toLowerCase()) || containsIdentity(value)) { preserved.push(path); return value; }
      findings.push({ path, kind: "selected", replacement: "[REDACTED]" });
      return "[REDACTED]";
    }
    if (Array.isArray(value)) return value.map((item, i) => visit(item, `${path}/${i}`, String(i)));
    if (value && typeof value === "object") {
      const output: Record<string, unknown> = Object.create(null);
      for (const [childKey, child] of Object.entries(value)) output[childKey] = visit(child, `${path}/${escapePointer(childKey)}`, childKey);
      return output;
    }
    if (preserveKeys.has(key.toLowerCase())) { preserved.push(path); return value; }
    if (memoKeys.has(key.toLowerCase()) && value !== null && value !== "") {
      findings.push({ path, kind: "memo", replacement: "[MEMO REDACTED]" });
      return "[MEMO REDACTED]";
    }
    if (typeof value === "string" && (StrKey.isValidEd25519PublicKey(value) || StrKey.isValidMed25519PublicKey(value))) {
      if (!aliases.has(value)) aliases.set(value, `ACCOUNT_${aliases.size + 1}`);
      const replacement = aliases.get(value)!;
      findings.push({ path, kind: "account", replacement });
      return replacement;
    }
    return value;
  }
  return { document: visit(input.document, "", ""), findings, foundPaths, preserved };
}
