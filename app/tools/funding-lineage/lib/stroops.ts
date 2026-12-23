import { FundingLineageFailure } from "../types";
import { MAX_STROOPS } from "./limits";

const AMOUNT_PATTERN = /^(?:0|[1-9]\d*)(?:\.(\d{1,7}))?$/;

/**
 * Convert a Horizon decimal amount string into exact stroops.
 * Floating-point numbers are rejected so large balances stay lossless.
 */
export function parseStartingBalance(raw: unknown, row: number): bigint {
  if (typeof raw !== "string") {
    throw new FundingLineageFailure("malformed_data", "Starting balance must be a decimal string.", [
      { row, field: "starting_balance", message: "Use a string with at most seven decimal places." }
    ]);
  }
  if (!AMOUNT_PATTERN.test(raw)) {
    throw new FundingLineageFailure("malformed_data", "Starting balance is not an exact Stellar amount.", [
      { row, field: "starting_balance", message: "Use a non-negative decimal string with at most seven places." }
    ]);
  }
  const [whole, fraction = ""] = raw.split(".");
  const stroops = BigInt(whole) * 10_000_000n + BigInt(fraction.padEnd(7, "0") || "0");
  if (stroops > MAX_STROOPS) {
    throw new FundingLineageFailure("too_large", "Starting balance exceeds the signed 64-bit stroop limit.", [
      { row, field: "starting_balance", message: "Amount is larger than Stellar can represent." }
    ]);
  }
  return stroops;
}

/** Format stroops as a seven-place decimal without converting through Number. */
export function formatStroops(stroops: string | bigint): string {
  const value = typeof stroops === "bigint" ? stroops : BigInt(stroops);
  const whole = value / 10_000_000n;
  const fraction = (value % 10_000_000n).toString().padStart(7, "0");
  return `${whole}.${fraction}`;
}
