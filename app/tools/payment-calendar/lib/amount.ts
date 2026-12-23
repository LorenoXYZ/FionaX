const MAX_STROOPS = 9223372036854775807n;
const AMOUNT_PATTERN = /^(0|[1-9]\d{0,11})(\.\d{1,7})?$/;

/** Convert a Horizon decimal amount string into exact stroops. */
export function amountToStroops(value: unknown): bigint | null {
  if (typeof value !== "string" || !AMOUNT_PATTERN.test(value)) return null;
  const [whole, fraction = ""] = value.split(".");
  const units = BigInt(whole) * 10_000_000n + BigInt(fraction.padEnd(7, "0") || "0");
  if (units > MAX_STROOPS) return null;
  return units;
}

/** Render exact stroops as a seven-decimal Stellar amount. */
export function stroopsToAmount(units: bigint): string {
  const sign = units < 0n ? "-" : "";
  const abs = units < 0n ? -units : units;
  return `${sign}${abs / 10_000_000n}.${(abs % 10_000_000n).toString().padStart(7, "0")}`;
}
