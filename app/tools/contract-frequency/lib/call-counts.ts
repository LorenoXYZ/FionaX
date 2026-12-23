import type { CallCountResult, CallCountRow, CallSource, WalkNode, WalkResult } from "../types";
import { callKey } from "./identity";
import { isAttempt, isCommitted, isFailed, isUnknownEffect } from "./effect-classify";

function emptyRow(node: WalkNode): CallCountRow {
  return {
    key: callKey(node.contractId, node.functionName),
    contractId: node.contractId,
    functionName: node.functionName,
    committedDirect: 0,
    committedNested: 0,
    attemptDirect: 0,
    attemptNested: 0,
    failedDirect: 0,
    failedNested: 0,
    unknownDirect: 0,
    unknownNested: 0,
    sources: []
  };
}

function sourceFrom(node: WalkNode): CallSource {
  return {
    invocationId: node.invocationId,
    invocationIndex: node.invocationIndex,
    ledger: node.ledger,
    depth: node.depth,
    parentPath: node.parentPath.map((step) => ({ ...step })),
    effect: node.effect,
    nodeIndex: node.nodeIndex
  };
}

/**
 * Count direct roots and nested calls separately. Each row keeps the source
 * invocation so the UI can drill down to the walked node.
 */
export function countCalls(walk: WalkResult): CallCountResult {
  const rows = new Map<string, CallCountRow>();

  for (const node of walk.nodes) {
    const key = callKey(node.contractId, node.functionName);
    const row = rows.get(key) ?? emptyRow(node);
    const nested = node.depth > 0;

    if (isCommitted(node.effect)) {
      if (nested) row.committedNested += 1;
      else row.committedDirect += 1;
    } else if (isAttempt(node.effect)) {
      if (nested) row.attemptNested += 1;
      else row.attemptDirect += 1;
      if (isFailed(node.effect)) {
        if (nested) row.failedNested += 1;
        else row.failedDirect += 1;
      }
    } else if (isUnknownEffect(node.effect)) {
      if (nested) row.unknownNested += 1;
      else row.unknownDirect += 1;
    }

    row.sources.push(sourceFrom(node));
    rows.set(key, row);
  }

  return {
    rows: [...rows.values()].sort((left, right) => left.key.localeCompare(right.key))
  };
}
