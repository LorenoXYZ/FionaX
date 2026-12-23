const UNSIGNED_INTEGER = /^(0|[1-9]\d*)$/;
const UINT64_MAX = 18446744073709551615n;

export function parseExactInteger(value: unknown): bigint | null {
  if (typeof value === "bigint") {
    if (value < 0n || value > UINT64_MAX) return null;
    return value;
  }
  if (typeof value === "number") {
    if (!Number.isInteger(value) || value < 0 || !Number.isSafeInteger(value)) return null;
    return BigInt(value);
  }
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (!UNSIGNED_INTEGER.test(trimmed)) return null;
    const parsed = BigInt(trimmed);
    if (parsed > UINT64_MAX) return null;
    return parsed;
  }
  return null;
}

export function integerToString(value: bigint): string {
  return value.toString(10);
}

export function compareIntegerStrings(left: string, right: string): number {
  const a = BigInt(left);
  const b = BigInt(right);
  if (a < b) return -1;
  if (a > b) return 1;
  return 0;
}
