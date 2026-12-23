import { collectShapes } from "./event-shapes";
import type {
  DriftOutcome,
  FamilyComparison,
  LedgerRef,
  NormalizedEvent,
  ObservedVariant
} from "../types";

function refsFor(events: NormalizedEvent[], signature: string): LedgerRef[] {
  const match = events.find((event) => event.signature === signature);
  if (!match) return [];
  return [{ window: match.window, ledger: match.ledger, id: match.id, path: match.path }];
}

function uniqueSignatures(events: NormalizedEvent[]): string[] {
  return [...new Set(events.map((event) => event.signature))].sort();
}

export function compareFamily(
  contractId: string,
  family: string,
  events: NormalizedEvent[],
  comparisonEmpty: boolean
): FamilyComparison {
  const baseline = events.filter((event) => event.window === "baseline");
  const comparison = events.filter((event) => event.window === "comparison");
  const baselineSigs = uniqueSignatures(baseline);
  const comparisonSigs = uniqueSignatures(comparison);
  const added = comparisonSigs.filter((signature) => !baselineSigs.includes(signature));
  const removed = baselineSigs.filter((signature) => !comparisonSigs.includes(signature));
  const unchanged = baselineSigs.filter((signature) => comparisonSigs.includes(signature));
  const signatures = [...new Set([...baselineSigs, ...comparisonSigs])].sort();
  const variants: ObservedVariant[] = signatures.map((signature) => ({
    signature,
    countBaseline: baseline.filter((event) => event.signature === signature).length,
    countComparison: comparison.filter((event) => event.signature === signature).length,
    refs: [...refsFor(baseline, signature), ...refsFor(comparison, signature)]
  }));

  let status: FamilyComparison["status"] = "stable";
  if (comparisonEmpty) status = "incomplete";
  else if (added.length > 0 || removed.length > 0) status = "drift";

  return { contractId, family, status, added, removed, unchanged, variants };
}

export function compareVariants(
  events: NormalizedEvent[],
  comparisonEventCount: number
): FamilyComparison[] {
  const groups = collectShapes(events);
  const comparisonEmpty = comparisonEventCount === 0;
  return [...groups.entries()]
    .map(([key, group]) => {
      const [contractId, family] = key.split("::");
      return compareFamily(contractId, family, group, comparisonEmpty);
    })
    .sort((left, right) => {
      const contract = left.contractId.localeCompare(right.contractId);
      return contract !== 0 ? contract : left.family.localeCompare(right.family);
    });
}

export function outcomeFromFamilies(
  events: NormalizedEvent[],
  families: FamilyComparison[],
  comparisonEvents: number,
  baselineEvents: number
): { outcome: DriftOutcome; notes: string[] } {
  const notes: string[] = [];
  if (events.length === 0) {
    notes.push("No contract events remained after exclusions.");
    return { outcome: "empty", notes };
  }
  if (comparisonEvents === 0) {
    notes.push("The comparison window has no contract events, so stability cannot be confirmed.");
    return { outcome: "incomplete", notes };
  }
  if (baselineEvents === 0) {
    notes.push("The baseline window has no contract events, so added shapes cannot be compared against a prior schema.");
    return { outcome: "incomplete", notes };
  }
  if (families.some((family) => family.status === "drift")) {
    notes.push("A family gained or lost a type signature between the windows.");
    return { outcome: "drift", notes };
  }
  notes.push("Reordered map entries with the same keys and value types were treated as one shape.");
  return { outcome: "stable", notes };
}
