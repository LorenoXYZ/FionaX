import { MAX_ACCOUNTS } from "./limits";
import { FundingLineageFailure, type CreationEdge, type CreationGraph, type CreationRecord, type ExcludedRecord, type StellarNetworkName } from "../types";

function compareRecords(left: CreationRecord, right: CreationRecord): number {
  if (left.createdAtMs !== right.createdAtMs) return left.createdAtMs - right.createdAtMs;
  if (left.operationId === right.operationId) return left.row - right.row;
  return left.operationId < right.operationId ? -1 : 1;
}

/**
 * Build a directed funding graph from successful create_account records.
 * Each edge keeps the original transaction reference and source row.
 */
export function buildCreationGraph(
  records: CreationRecord[],
  exclusions: ExcludedRecord[],
  network: StellarNetworkName
): CreationGraph {
  const successful = records.filter((record) => record.successful && record.network === network);
  const nodes = new Set<string>();
  const edges: CreationEdge[] = [];

  for (const record of [...successful].sort(compareRecords)) {
    nodes.add(record.funder);
    nodes.add(record.account);
    edges.push({
      from: record.funder,
      to: record.account,
      record
    });
  }

  if (nodes.size > MAX_ACCOUNTS) {
    throw new FundingLineageFailure("too_large", "The pasted records mention too many accounts.", [
      { field: "operations", message: `At most ${MAX_ACCOUNTS} distinct accounts can be traced in one paste.` }
    ]);
  }

  return {
    network,
    nodes: [...nodes].sort(),
    edges,
    records: [...successful].sort(compareRecords),
    exclusions
  };
}

/** Return successful creations of one address, earliest first. */
export function creationsOf(graph: CreationGraph, account: string): CreationRecord[] {
  return graph.records.filter((record) => record.account === account);
}

/** Return successful creations funded by one address, earliest first. */
export function fundedBy(graph: CreationGraph, funder: string): CreationRecord[] {
  return graph.records.filter((record) => record.funder === funder);
}
