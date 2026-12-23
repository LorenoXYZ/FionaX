import { MAX_STROOPS, STROOPS_PER_UNIT } from "@/app/tools/holder-concentration/lib/limits";

const AMOUNT_PATTERN = /^(?:0|[1-9]\d*)(?:\.(\d{1,7}))?$/;

export function parseAmountToStroops(raw: unknown): { ok: true; stroops: bigint } | { ok: false; message: string } {
  if (typeof raw !== "string") {
    return { ok: false, message: "Balance must be a decimal string so stroops stay exact." };
  }
  if (!AMOUNT_PATTERN.test(raw)) {
    return { ok: false, message: "Balance must have at most seven decimal places and no sign or exponent." };
  }
  const [whole, fraction = ""] = raw.split(".");
  const stroops = BigInt(whole) * STROOPS_PER_UNIT + BigInt(fraction.padEnd(7, "0") || "0");
  if (stroops > MAX_STROOPS) {
    return { ok: false, message: "Balance exceeds Stellar's signed 64-bit stroop limit." };
  }
  return { ok: true, stroops };
}

export function stroopsToAmount(stroops: bigint): string {
  const sign = stroops < 0n ? "-" : "";
  const abs = stroops < 0n ? -stroops : stroops;
  return `${sign}${abs / STROOPS_PER_UNIT}.${(abs % STROOPS_PER_UNIT).toString().padStart(7, "0")}`;
}
