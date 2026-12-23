import { OfferLifetimeFailure } from "@/app/tools/offer-lifetime/lib/offerLifetime.errors";
import { MAX_STROOPS } from "@/app/tools/offer-lifetime/lib/limits";

const AMOUNT_PATTERN = /^(?:0|[1-9]\d*)(?:\.(\d{1,7}))?$/;

export function parseAmount(raw: unknown, field: string): bigint {
  if (typeof raw !== "string") {
    throw new OfferLifetimeFailure("malformed_data", `${field} must be a decimal string.`, field);
  }
  if (!AMOUNT_PATTERN.test(raw)) {
    throw new OfferLifetimeFailure(
      "malformed_data",
      `${field} must be a non-negative decimal with at most seven places and no sign or exponent.`,
      field
    );
  }
  const [whole, fraction = ""] = raw.split(".");
  const stroops = BigInt(whole) * 10_000_000n + BigInt(fraction.padEnd(7, "0") || "0");
  if (stroops > MAX_STROOPS) {
    throw new OfferLifetimeFailure("too_large", `${field} exceeds Stellar's signed 64-bit stroop limit.`, field);
  }
  return stroops;
}

export function formatStroops(stroops: bigint): string {
  const sign = stroops < 0n ? "-" : "";
  const abs = stroops < 0n ? -stroops : stroops;
  return `${sign}${abs / 10_000_000n}.${(abs % 10_000_000n).toString().padStart(7, "0")}`;
}

export function formatSignedStroops(stroops: bigint): string {
  if (stroops > 0n) return `+${formatStroops(stroops)}`;
  return formatStroops(stroops);
}
