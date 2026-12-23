import { copy } from "../copy";
import type { FundingLineageInput, FundingLineageResult } from "../types";
import { buildCreationGraph } from "./creation-graph";
import { findRecreations } from "./incarnations";
import { parseCreateAccountRecords } from "./parse-records";
import { findSharedFunders } from "./shared-funders";
import { traceFundingPaths } from "./funding-paths";

/**
 * Trace funding lineage from already validated pasted records.
 * Empty and incomplete outcomes stay distinct from validation failures.
 */
export function runFundingLineage(input: FundingLineageInput): FundingLineageResult {
  const parsed = parseCreateAccountRecords(input.records, input.network);
  const graph = buildCreationGraph(parsed.records, parsed.exclusions, input.network);
  const { earliestPath, recreationPaths } = traceFundingPaths(graph, input.account, input.roots);
  const recreations = findRecreations(graph);
  const sharedFunders = findSharedFunders(graph);
  const notes = [copy.ownerCaveat];

  if (!earliestPath) {
    return {
      network: input.network,
      account: input.account,
      status: "empty",
      graph,
      earliestPath: null,
      recreationPaths: [],
      recreations,
      sharedFunders,
      notes: [...notes, copy.emptyResult]
    };
  }

  const incomplete =
    earliestPath.flags.length > 0 ||
    recreationPaths.some((path) => path.flags.length > 0) ||
    graph.exclusions.some((exclusion) => exclusion.reason.includes("incomplete evidence"));

  if (incomplete) notes.push(copy.incomplete);

  return {
    network: input.network,
    account: input.account,
    status: incomplete ? "incomplete" : "complete",
    graph,
    earliestPath,
    recreationPaths,
    recreations,
    sharedFunders,
    notes
  };
}
