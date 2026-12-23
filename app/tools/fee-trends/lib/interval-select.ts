import { compareIntegerStrings, parseExactInteger, integerToString } from "@/app/tools/fee-trends/lib/integer-fee";
import type { IntervalSelection, NormalizedFeeSample, SampleExclusion } from "@/app/tools/fee-trends/types";

const LEDGER_BOUND = /^(0|[1-9]\d*)$/;

export function classifyBound(value: string): "date" | "ledger" | "empty" | "invalid" {
  const trimmed = value.trim();
  if (!trimmed) return "empty";
  if (LEDGER_BOUND.test(trimmed) && parseExactInteger(trimmed) !== null) return "ledger";
  if (!Number.isNaN(Date.parse(trimmed))) return "date";
  return "invalid";
}

export function resolveInterval(fromRaw: string, toRaw: string, jsonInterval: IntervalSelection): { ok: true; interval: IntervalSelection } | { ok: false; message: string } {
  const from = fromRaw.trim() || jsonInterval.from || "";
  const to = toRaw.trim() || jsonInterval.to || "";
  const fromKind = classifyBound(from);
  const toKind = classifyBound(to);
  if (fromKind === "invalid") return { ok: false, message: "interval.start must be an ISO-8601 date or a ledger number." };
  if (toKind === "invalid") return { ok: false, message: "interval.end must be an ISO-8601 date or a ledger number." };
  if (fromKind === "empty" && toKind === "empty") {
    return { ok: true, interval: { from: null, to: null, kind: "none" } };
  }
  if (fromKind !== "empty" && toKind !== "empty" && fromKind !== toKind) {
    return { ok: false, message: "interval.start and interval.end must both be dates or both be ledger numbers." };
  }
  const kind = (fromKind === "empty" ? toKind : fromKind) as "date" | "ledger";
  if (kind === "ledger" && from && to && compareIntegerStrings(from, to) > 0) {
    return { ok: false, message: "interval.start ledger must be less than or equal to interval.end." };
  }
  if (kind === "date" && from && to && Date.parse(from) > Date.parse(to)) {
    return { ok: false, message: "interval.start date must be less than or equal to interval.end." };
  }
  return {
    ok: true,
    interval: {
      from: from || null,
      to: to || null,
      kind
    }
  };
}

function inInterval(sample: NormalizedFeeSample, interval: IntervalSelection): boolean {
  if (interval.kind === "none") return true;
  if (interval.kind === "ledger") {
    if (interval.from && compareIntegerStrings(sample.lastLedger, interval.from) < 0) return false;
    if (interval.to && compareIntegerStrings(sample.lastLedger, interval.to) > 0) return false;
    return true;
  }
  const observed = Date.parse(sample.observedAt);
  if (interval.from && observed < Date.parse(interval.from)) return false;
  if (interval.to && observed > Date.parse(interval.to)) return false;
  return true;
}

export function applyInterval(samples: NormalizedFeeSample[], interval: IntervalSelection): {
  kept: NormalizedFeeSample[];
  exclusions: SampleExclusion[];
} {
  const kept: NormalizedFeeSample[] = [];
  const exclusions: SampleExclusion[] = [];
  for (const sample of samples) {
    if (inInterval(sample, interval)) {
      kept.push(sample);
      continue;
    }
    exclusions.push({
      sourceIndex: sample.sourceIndex,
      lastLedger: sample.lastLedger,
      observedAt: sample.observedAt,
      reason: "outside_interval",
      detail: `Ledger ${sample.lastLedger} observed at ${sample.observedAt} is outside the selected interval.`
    });
  }
  return { kept, exclusions };
}

export function jsonIntervalFromUnknown(raw: unknown): IntervalSelection {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return { from: null, to: null, kind: "none" };
  }
  const row = raw as Record<string, unknown>;
  const from = typeof row.from === "string" ? row.from : typeof row.start === "string" ? row.start : null;
  const to = typeof row.to === "string" ? row.to : typeof row.end === "string" ? row.end : null;
  return { from, to, kind: "none" };
}

export function ledgerBoundString(value: string): string | null {
  const parsed = parseExactInteger(value);
  return parsed === null ? null : integerToString(parsed);
}
