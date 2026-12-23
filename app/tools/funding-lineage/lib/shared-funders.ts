import type { CreationGraph, SharedFunderFinding } from "../types";
import { fundedBy } from "./creation-graph";

/**
 * Report accounts that share a funding source.
 * This is a graph fact only and never an ownership claim.
 */
export function findSharedFunders(graph: CreationGraph): SharedFunderFinding[] {
  const funders = new Set(graph.records.map((record) => record.funder));
  const findings: SharedFunderFinding[] = [];
  for (const funder of [...funders].sort()) {
    const children = fundedBy(graph, funder);
    const accounts = [...new Set(children.map((record) => record.account))];
    if (accounts.length < 2) continue;
    findings.push({
      funder,
      accounts,
      rows: children.map((record) => record.row)
    });
  }
  return findings;
}
