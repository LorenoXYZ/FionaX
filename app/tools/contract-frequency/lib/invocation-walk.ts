import type {
  FrequencyInput,
  PathStep,
  TreeNode,
  WalkExclusion,
  WalkNode,
  WalkResult
} from "../types";
import { MAX_DEPTH, MAX_NODES_TOTAL } from "./limits";
import { extendParentPath } from "./parent-path";

interface WalkState {
  nodes: WalkNode[];
  exclusions: WalkExclusion[];
  totalNodes: number;
  incomplete: boolean;
}

function exclude(
  state: WalkState,
  invocationId: string,
  invocationIndex: number,
  field: string,
  reason: WalkExclusion["reason"],
  parentPath: PathStep[],
  message: string
) {
  state.incomplete = true;
  state.exclusions.push({ invocationId, invocationIndex, field, reason, parentPath, message });
}

function walkNode(
  node: TreeNode,
  depth: number,
  parentPath: PathStep[],
  invocationId: string,
  invocationIndex: number,
  ledger: string | null,
  effect: WalkNode["effect"],
  field: string,
  state: WalkState
) {
  if (state.totalNodes >= MAX_NODES_TOTAL) {
    exclude(
      state,
      invocationId,
      invocationIndex,
      field,
      "node_bound",
      parentPath,
      `${field} was excluded because the export exceeds ${MAX_NODES_TOTAL} walked nodes.`
    );
    return;
  }

  if (depth > MAX_DEPTH) {
    exclude(
      state,
      invocationId,
      invocationIndex,
      field,
      "depth_bound",
      parentPath,
      `${field} exceeds the maximum depth of ${MAX_DEPTH}.`
    );
    return;
  }

  const nodeIndex = state.nodes.length;
  state.totalNodes += 1;
  state.nodes.push({
    invocationId,
    invocationIndex,
    ledger,
    contractId: node.contractId,
    functionName: node.functionName,
    depth,
    parentPath: parentPath.map((step) => ({ ...step })),
    effect,
    truncated: node.truncated,
    nodeIndex
  });

  if (node.truncated) {
    exclude(
      state,
      invocationId,
      invocationIndex,
      field,
      "truncated_subtree",
      extendParentPath(parentPath, node.contractId, node.functionName),
      `${field} is marked truncated, so nested calls under this node are incomplete.`
    );
    return;
  }

  const childPath = extendParentPath(parentPath, node.contractId, node.functionName);
  node.children.forEach((child, index) => {
    walkNode(
      child,
      depth + 1,
      childPath,
      invocationId,
      invocationIndex,
      ledger,
      effect,
      `${field}.children[${index}]`,
      state
    );
  });
}

/**
 * Walk bounded invocation trees. Depth and node bounds exclude overflow
 * instead of throwing, and every kept node retains its parent path.
 */
export function walkInvocations(input: FrequencyInput): WalkResult {
  const state: WalkState = { nodes: [], exclusions: [], totalNodes: 0, incomplete: false };

  input.invocations.forEach((invocation) => {
    if (invocation.effect === null) {
      exclude(
        state,
        invocation.id,
        invocation.index,
        `invocations[${invocation.index}].effect`,
        "missing_effect",
        [],
        `invocations[${invocation.index}].effect is missing, so committed effects cannot be separated from attempts.`
      );
    }
    walkNode(
      invocation.root,
      0,
      [],
      invocation.id,
      invocation.index,
      invocation.ledger || null,
      invocation.effect,
      `invocations[${invocation.index}].root`,
      state
    );
  });

  return { nodes: state.nodes, exclusions: state.exclusions, incomplete: state.incomplete };
}
