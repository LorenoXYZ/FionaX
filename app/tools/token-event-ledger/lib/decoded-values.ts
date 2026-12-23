import { parseRawUnits, parseSignedUnits } from "@/app/tools/token-event-ledger/lib/integer-units";

export function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

export function readDecodedScalar(value: unknown): unknown {
  if (!isRecord(value)) return value;
  if (typeof value.type === "string" && "value" in value) return value.value;
  return value;
}

export function readDecodedString(value: unknown): string | null {
  const scalar = readDecodedScalar(value);
  if (typeof scalar === "string" && scalar.trim()) return scalar.trim();
  return null;
}

export function readDecodedSymbol(value: unknown): string | null {
  if (typeof value === "string" && value.trim()) return value.trim();
  if (!isRecord(value)) return null;
  if (value.type === "symbol" || value.type === "string" || value.type === undefined) {
    return readDecodedString(value);
  }
  return readDecodedString(value);
}

export function readDecodedAddress(value: unknown): string | null {
  if (typeof value === "string" && value.trim()) return value.trim();
  if (!isRecord(value)) return null;
  if (value.type === "address" || value.type === undefined) {
    const direct = readDecodedString(value);
    if (direct) return direct;
  }
  if (typeof value.address === "string" && value.address.trim()) return value.address.trim();
  return readDecodedString(value);
}

export function readAmountFromUnknown(value: unknown): bigint | null {
  const scalar = readDecodedScalar(value);
  const unsigned = parseRawUnits(scalar);
  if (unsigned !== null) return unsigned;
  const signed = parseSignedUnits(scalar);
  if (signed !== null && signed >= 0n) return signed;
  if (isRecord(value)) {
    if ("amount" in value) return readAmountFromUnknown(value.amount);
    if ("i128" in value) return readAmountFromUnknown(value.i128);
    if (Array.isArray(value.entries)) return readAmountFromMapEntries(value.entries);
    if (Array.isArray(value.value) && value.type === "map") return readAmountFromMapEntries(value.value);
  }
  return null;
}

function mapKeyName(key: unknown): string | null {
  const symbol = readDecodedSymbol(key);
  if (symbol) return symbol;
  return readDecodedString(key);
}

function readAmountFromMapEntries(entries: unknown[]): bigint | null {
  for (const entry of entries) {
    if (!isRecord(entry)) continue;
    const name = mapKeyName(entry.key);
    if (name === "amount") return readAmountFromUnknown(entry.value);
  }
  return null;
}

export function looksLikeAmountMap(value: unknown): boolean {
  if (!isRecord(value)) return false;
  if ("amount" in value) return true;
  if (value.type === "map") return true;
  if (Array.isArray(value.entries)) return true;
  return false;
}
