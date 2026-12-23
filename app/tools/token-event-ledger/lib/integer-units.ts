const UNSIGNED_INTEGER = /^(0|[1-9]\d*)$/;
const SIGNED_INTEGER = /^-?(0|[1-9]\d*)$/;
const I128_MAX = 170141183460469231731687303715884105727n;
const I128_MIN = -170141183460469231731687303715884105728n;
const U128_MAX = 340282366920938463463374607431768211455n;

export function integerToString(value: bigint): string {
  return value.toString(10);
}

export function parseRawUnits(value: unknown): bigint | null {
  if (typeof value === "bigint") {
    if (value < 0n || value > I128_MAX) return null;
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
    if (parsed > I128_MAX) return null;
    return parsed;
  }
  return null;
}

export function parseSignedUnits(value: unknown): bigint | null {
  if (typeof value === "bigint") {
    if (value < I128_MIN || value > I128_MAX) return null;
    return value;
  }
  if (typeof value === "number") {
    if (!Number.isInteger(value) || !Number.isSafeInteger(value)) return null;
    return BigInt(value);
  }
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (!SIGNED_INTEGER.test(trimmed) || trimmed === "-0") return null;
    const parsed = BigInt(trimmed);
    if (parsed < I128_MIN || parsed > I128_MAX) return null;
    return parsed;
  }
  return null;
}

export function parseDecimals(value: unknown): number | null | undefined {
  if (value === undefined || value === null || value === "") return undefined;
  if (typeof value === "number") {
    if (!Number.isInteger(value) || value < 0 || value > 38) return null;
    return value;
  }
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (!UNSIGNED_INTEGER.test(trimmed)) return null;
    const parsed = Number(trimmed);
    if (!Number.isInteger(parsed) || parsed < 0 || parsed > 38) return null;
    return parsed;
  }
  return null;
}

export function isWithinU128(value: bigint): boolean {
  return value >= 0n && value <= U128_MAX;
}

export function compareIntegerStrings(left: string, right: string): number {
  const a = BigInt(left);
  const b = BigInt(right);
  if (a < b) return -1;
  if (a > b) return 1;
  return 0;
}
