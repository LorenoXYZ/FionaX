import type { CreationGraph, CreationRecord, RecreationFinding } from "../types";
import { creationsOf } from "./creation-graph";

/**
 * Group repeated creations of the same address.
 * A later create_account after a merge is a new incarnation, not proof of the same owner.
 */
export function findRecreations(graph: CreationGraph): RecreationFinding[] {
  const accounts = new Set(graph.records.map((record) => record.account));
  const findings: RecreationFinding[] = [];
  for (const account of [...accounts].sort()) {
    const incarnations = creationsOf(graph, account);
    if (incarnations.length < 2) continue;
    findings.push({
      account,
      incarnations: incarnations.map((record) => ({
        row: record.row,
        funder: record.funder,
        createdAt: record.createdAt,
        transactionHash: record.transactionHash
      }))
    });
  }
  return findings;
}

/**
 * Choose the funder incarnation that existed when a child account was funded.
 * The latest creation at or before the child timestamp is the supporting ancestor.
 */
export function incarnationAt(records: CreationRecord[], atMs: number): CreationRecord | undefined {
  const eligible = records.filter((record) => record.createdAtMs <= atMs);
  return eligible[eligible.length - 1];
}
