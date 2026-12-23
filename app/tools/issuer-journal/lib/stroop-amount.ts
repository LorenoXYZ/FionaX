import { JournalFailure } from "@/app/tools/issuer-journal/lib/issuerJournal.errors";

const MAX_STROOPS = 9_223_372_036_854_775_807n;
const AMOUNT_PATTERN = /^(?:0|[1-9]\d*)(?:\.(\d{1,7}))?$/;

/** Parse a Horizon decimal amount string into exact stroops. */
export function parseAmount(raw: unknown, field = "amount"): bigint {
  if (typeof raw !== "string") {
    throw new JournalFailure("malformed_data", "Amounts must be decimal strings.", [{ field, message: "Use a Horizon decimal string such as 1.0000000." }]);
  }
  if (!AMOUNT_PATTERN.test(raw)) {
    throw new JournalFailure("malformed_data", "Amount must have at most seven decimal places and no sign or exponent.", [{ field, message: "Use an unsigned decimal with at most seven places." }]);
  }
  const [whole, fraction = ""] = raw.split(".");
  const stroops = BigInt(whole) * 10_000_000n + BigInt(fraction.padEnd(7, "0") || "0");
  if (stroops > MAX_STROOPS) {
    throw new JournalFailure("too_large", "Amount exceeds Stellar's signed 64-bit stroop limit.", [{ field, message: "Amount exceeds the signed 64-bit stroop limit." }]);
  }
  return stroops;
}
