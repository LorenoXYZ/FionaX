import { parseExactInteger } from "@/app/tools/fee-trends/lib/integer-fee";
import { PERCENTILE_KEYS, STAT_KEYS, type FeeDistribution, type PercentileKey } from "@/app/tools/fee-trends/types";

export interface DistributionParse {
  distribution: FeeDistribution;
  incompleteFields: string[];
  errors: string[];
}

function emptyDistribution(): FeeDistribution {
  return { min: null, max: null, mode: null, percentiles: {} };
}

export function parseFeeDistribution(raw: unknown, fieldPath: string): DistributionParse {
  if (raw === undefined || raw === null) {
    return { distribution: emptyDistribution(), incompleteFields: [fieldPath], errors: [] };
  }
  if (typeof raw !== "object" || Array.isArray(raw)) {
    return { distribution: emptyDistribution(), incompleteFields: [], errors: [`${fieldPath} must be an object.`] };
  }
  const row = raw as Record<string, unknown>;
  const distribution = emptyDistribution();
  const incompleteFields: string[] = [];
  const errors: string[] = [];

  for (const key of STAT_KEYS) {
    if (row[key] === undefined || row[key] === null) {
      incompleteFields.push(`${fieldPath}.${key}`);
      continue;
    }
    const parsed = parseExactInteger(row[key]);
    if (parsed === null) {
      errors.push(`${fieldPath}.${key} must be a non-negative integer stroop value.`);
      continue;
    }
    distribution[key] = parsed;
  }

  for (const key of PERCENTILE_KEYS) {
    if (row[key] === undefined || row[key] === null) {
      incompleteFields.push(`${fieldPath}.${key}`);
      continue;
    }
    const parsed = parseExactInteger(row[key]);
    if (parsed === null) {
      errors.push(`${fieldPath}.${key} must be a non-negative integer stroop value.`);
      continue;
    }
    distribution.percentiles[key as PercentileKey] = parsed;
  }

  return { distribution, incompleteFields, errors };
}

export function hasAnyPercentile(distribution: FeeDistribution | null): boolean {
  if (!distribution) return false;
  return PERCENTILE_KEYS.some((key) => distribution.percentiles[key] !== undefined);
}
