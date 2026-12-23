import type { CreationGraph, CreationRecord, FundingPath, PathStep } from "../types";
import { creationsOf } from "./creation-graph";
import { incarnationAt } from "./incarnations";

function toStep(record: CreationRecord): PathStep {
  return {
    account: record.account,
    funder: record.funder,
    row: record.row,
    operationId: record.operationId,
    transactionHash: record.transactionHash,
    createdAt: record.createdAt,
    startingBalanceStroops: record.startingBalanceStroops
  };
}

function walkPath(
  graph: CreationGraph,
  start: CreationRecord,
  roots: Set<string>,
  kind: FundingPath["kind"]
): FundingPath {
  const steps: PathStep[] = [];
  const flags: FundingPath["flags"] = [];
  const visited = new Set<string>();
  let current: CreationRecord | undefined = start;
  let missingAncestor: string | undefined;
  let cycleAt: string | undefined;

  while (current) {
    if (visited.has(current.account)) {
      flags.push("cycle");
      cycleAt = current.account;
      break;
    }
    visited.add(current.account);
    steps.push(toStep(current));

    if (roots.has(current.funder)) break;

    const parentCreations = creationsOf(graph, current.funder);
    if (parentCreations.length === 0) {
      flags.push("missing_ancestor");
      missingAncestor = current.funder;
      break;
    }

    const supporting = incarnationAt(parentCreations, current.createdAtMs);
    if (!supporting) {
      flags.push("time_gap");
      missingAncestor = current.funder;
      break;
    }
    current = supporting;
  }

  return { kind, steps, flags, missingAncestor, cycleAt };
}

/**
 * Display the earliest supported funding path for the selected account.
 * Later recreations are traced separately so a merged-and-recreated address
 * is not collapsed into a single owner history.
 */
export function traceFundingPaths(graph: CreationGraph, account: string, roots: string[]): {
  earliestPath: FundingPath | null;
  recreationPaths: FundingPath[];
} {
  const creations = creationsOf(graph, account);
  if (creations.length === 0) {
    return { earliestPath: null, recreationPaths: [] };
  }
  const rootSet = new Set(roots);
  const earliestPath = walkPath(graph, creations[0], rootSet, "earliest");
  const recreationPaths = creations.slice(1).map((record) => walkPath(graph, record, rootSet, "recreation"));
  return { earliestPath, recreationPaths };
}
