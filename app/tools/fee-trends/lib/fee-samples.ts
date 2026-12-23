import { parseFeeDistribution } from "@/app/tools/fee-trends/lib/fee-distribution";
import { parseExactInteger, integerToString } from "@/app/tools/fee-trends/lib/integer-fee";
import type { NormalizedFeeSample, SampleExclusion } from "@/app/tools/fee-trends/types";

const ISO_DATE = /^\d{4}-\d{2}-\d{2}(?:[T ]\d{2}:\d{2}(?::\d{2}(?:\.\d{1,9})?)?(?:Z|[+-]\d{2}:\d{2})?)?$/;

export interface SampleNormalizeResult {
  samples: NormalizedFeeSample[];
  errors: string[];
}

function readObservedAt(row: Record<string, unknown>, index: number, errors: string[]): string | null {
  const raw = row.observed_at ?? row.closed_at ?? row.captured_at;
  if (typeof raw !== "string" || !raw.trim()) {
    errors.push(`snapshots[${index}].observed_at is required as an ISO-8601 date.`);
    return null;
  }
  const value = raw.trim();
  if (!ISO_DATE.test(value) || Number.isNaN(Date.parse(value))) {
    errors.push(`snapshots[${index}].observed_at must be a valid ISO-8601 date.`);
    return null;
  }
  return value;
}

function readLedger(row: Record<string, unknown>, index: number, errors: string[]): string | null {
  const parsed = parseExactInteger(row.last_ledger ?? row.ledger);
  if (parsed === null || parsed === 0n) {
    errors.push(`snapshots[${index}].last_ledger must be a positive integer ledger number.`);
    return null;
  }
  return integerToString(parsed);
}

function readNetwork(row: Record<string, unknown>): string | null {
  const raw = row.network ?? row.network_passphrase;
  return typeof raw === "string" && raw.trim() ? raw.trim() : null;
}

function horizonBody(row: Record<string, unknown>): Record<string, unknown> {
  const nested = row.fee_stats;
  if (nested && typeof nested === "object" && !Array.isArray(nested)) {
    return nested as Record<string, unknown>;
  }
  return row;
}

export function normalizeFeeSamples(snapshots: unknown[]): SampleNormalizeResult {
  const samples: NormalizedFeeSample[] = [];
  const errors: string[] = [];
  let expectedNetwork: string | null = null;

  snapshots.forEach((entry, index) => {
    if (!entry || typeof entry !== "object" || Array.isArray(entry)) {
      errors.push(`snapshots[${index}] must be an object.`);
      return;
    }
    const row = entry as Record<string, unknown>;
    const body = horizonBody(row);
    const observedAt = readObservedAt(row, index, errors);
    const lastLedger = readLedger({ ...body, last_ledger: row.last_ledger ?? body.last_ledger, ledger: row.ledger ?? body.ledger }, index, errors);
    if (!observedAt || !lastLedger) return;

    const hasCharged = "fee_charged" in body;
    const hasMaxFee = "max_fee" in body;
    const hasMaxBid = "max_bid" in body;
    if (!hasCharged && !hasMaxFee && !hasMaxBid) {
      errors.push(`snapshots[${index}] must include fee_charged and/or max_fee.`);
      return;
    }

    const charged = parseFeeDistribution(hasCharged ? body.fee_charged : undefined, `snapshots[${index}].fee_charged`);
    const maxFeePath = hasMaxFee || !hasMaxBid ? `snapshots[${index}].max_fee` : `snapshots[${index}].max_bid`;
    const maxFee = parseFeeDistribution(hasMaxFee ? body.max_fee : hasMaxBid ? body.max_bid : undefined, maxFeePath);
    errors.push(...charged.errors, ...maxFee.errors);

    const network = readNetwork(row) ?? readNetwork(body);
    if (network) {
      if (expectedNetwork && expectedNetwork !== network) {
        errors.push(`snapshots[${index}] network identity does not match the other snapshots.`);
      }
      expectedNetwork = expectedNetwork ?? network;
    }

    const baseFeeRaw = body.last_ledger_base_fee ?? row.last_ledger_base_fee;
    let lastLedgerBaseFee: bigint | null = null;
    if (baseFeeRaw !== undefined && baseFeeRaw !== null) {
      lastLedgerBaseFee = parseExactInteger(baseFeeRaw);
      if (lastLedgerBaseFee === null) {
        errors.push(`snapshots[${index}].last_ledger_base_fee must be a non-negative integer.`);
      }
    }

    const usageRaw = body.ledger_capacity_usage ?? row.ledger_capacity_usage;
    let ledgerCapacityUsage: string | null = null;
    if (usageRaw !== undefined && usageRaw !== null) {
      if (typeof usageRaw === "string" && /^(0|[1-9]\d*)(?:\.\d+)?$/.test(usageRaw.trim())) {
        ledgerCapacityUsage = usageRaw.trim();
      } else {
        errors.push(`snapshots[${index}].ledger_capacity_usage must be a decimal string.`);
      }
    }

    const incompleteFields = [
      ...(hasCharged ? charged.incompleteFields : [`snapshots[${index}].fee_charged`]),
      ...(hasMaxFee || hasMaxBid ? maxFee.incompleteFields : [`snapshots[${index}].max_fee`])
    ];

    samples.push({
      sourceIndex: index,
      observedAt,
      lastLedger,
      lastLedgerBaseFee,
      ledgerCapacityUsage,
      network,
      feeCharged: hasCharged ? charged.distribution : null,
      maxFee: hasMaxFee || hasMaxBid ? maxFee.distribution : null,
      incompleteFields: [...new Set(incompleteFields)],
      anchorId: `fee-sample-${index}`
    });
  });

  return { samples, errors };
}

export function excludeRepeatedLedgers(samples: NormalizedFeeSample[]): {
  kept: NormalizedFeeSample[];
  exclusions: SampleExclusion[];
} {
  const seen = new Map<string, NormalizedFeeSample>();
  const kept: NormalizedFeeSample[] = [];
  const exclusions: SampleExclusion[] = [];

  for (const sample of samples) {
    const previous = seen.get(sample.lastLedger);
    if (!previous) {
      seen.set(sample.lastLedger, sample);
      kept.push(sample);
      continue;
    }
    exclusions.push({
      sourceIndex: sample.sourceIndex,
      lastLedger: sample.lastLedger,
      observedAt: sample.observedAt,
      reason: "repeated_ledger",
      detail: `Ledger ${sample.lastLedger} already appeared in snapshots[${previous.sourceIndex}].`
    });
  }

  return { kept, exclusions };
}
