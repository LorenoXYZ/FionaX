import { copy } from "@/app/tools/fee-trends/copy";
import { exceedsCharacterLimit, exceedsSnapshotLimit } from "@/app/tools/fee-trends/lib/input-bounds";
import { jsonIntervalFromUnknown } from "@/app/tools/fee-trends/lib/interval-select";
import { containsSecretKey } from "@/app/tools/fee-trends/lib/secret-guard";
import type { FeeTrendsError, ParsedFeeStatsInput } from "@/app/tools/fee-trends/types";

function fail(code: FeeTrendsError["code"], message: string, refs?: string[]): { ok: false; error: FeeTrendsError } {
  return { ok: false, error: { code, message, refs } };
}

function looksLikeHorizon(value: Record<string, unknown>): boolean {
  return "fee_charged" in value || "max_fee" in value || "max_bid" in value || "last_ledger" in value;
}

export function validateFeeTrendsInput(raw: string): { ok: true; parsed: ParsedFeeStatsInput } | { ok: false; error: FeeTrendsError } {
  if (containsSecretKey(raw)) {
    return fail("secret_key", copy.errors.secret_key);
  }
  if (exceedsCharacterLimit(raw)) {
    return fail("too_large", copy.errors.too_large);
  }
  const text = raw.trim();
  if (!text) {
    return fail("invalid_input", copy.errors.invalid_input);
  }

  let value: unknown;
  try {
    value = JSON.parse(text);
  } catch {
    return fail("malformed_data", "Paste valid JSON.", ["input"]);
  }

  if (Array.isArray(value)) {
    if (exceedsSnapshotLimit(value.length)) return fail("too_large", copy.errors.too_large, ["snapshots"]);
    return {
      ok: true,
      parsed: { snapshots: value, interval: { from: null, to: null, kind: "none" }, network: null, source: "array" }
    };
  }

  if (!value || typeof value !== "object") {
    return fail("unsupported_variant", copy.errors.unsupported_variant, ["input"]);
  }

  const root = value as Record<string, unknown>;
  const interval = jsonIntervalFromUnknown(root.interval);
  const network = typeof root.network === "string" && root.network.trim() ? root.network.trim() : null;

  if (Array.isArray(root.snapshots)) {
    if (exceedsSnapshotLimit(root.snapshots.length)) return fail("too_large", copy.errors.too_large, ["snapshots"]);
    return { ok: true, parsed: { snapshots: root.snapshots, interval, network, source: "snapshots" } };
  }

  if (Array.isArray(root.fee_stats)) {
    if (exceedsSnapshotLimit(root.fee_stats.length)) return fail("too_large", copy.errors.too_large, ["fee_stats"]);
    return { ok: true, parsed: { snapshots: root.fee_stats, interval, network, source: "fee_stats" } };
  }

  if (looksLikeHorizon(root) || (root.fee_stats && typeof root.fee_stats === "object" && !Array.isArray(root.fee_stats))) {
    return { ok: true, parsed: { snapshots: [root], interval, network, source: "single_horizon" } };
  }

  return fail("unsupported_variant", copy.errors.unsupported_variant, ["input"]);
}
