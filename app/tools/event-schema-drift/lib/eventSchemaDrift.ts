import { parseDecodedEvents } from "./parse-events";
import { compareVariants, outcomeFromFamilies } from "./variant-diff";
import { validateDriftInput } from "../schema";
import type { DriftResult } from "../types";

export function runEventSchemaDrift(raw: string): DriftResult {
  const input = validateDriftInput(raw);
  const parsed = parseDecodedEvents(input);
  const baselineEvents = parsed.events.filter((event) => event.window === "baseline").length;
  const comparisonEvents = parsed.events.filter((event) => event.window === "comparison").length;
  const families = compareVariants(parsed.events, comparisonEvents);
  const decided = outcomeFromFamilies(parsed.events, families, comparisonEvents, baselineEvents);
  const notes = [...decided.notes];
  if (parsed.exclusions.length > 0) {
    notes.push(`${parsed.exclusions.length} non-contract row(s) were excluded from the comparison.`);
  }
  return {
    network: input.network,
    outcome: decided.outcome,
    notes,
    summary: {
      contracts: new Set(parsed.events.map((event) => event.contractId)).size,
      families: families.length,
      driftedFamilies: families.filter((family) => family.status === "drift").length,
      baselineEvents,
      comparisonEvents,
      excluded: parsed.exclusions.length
    },
    events: parsed.events,
    exclusions: parsed.exclusions,
    families,
    baseline: { startLedger: input.baseline.startLedger, endLedger: input.baseline.endLedger },
    comparison: { startLedger: input.comparison.startLedger, endLedger: input.comparison.endLedger }
  };
}
