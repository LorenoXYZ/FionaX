import { FrequencyFailure, type TreeNode } from "../types";
import { isContractId, isFunctionName } from "./identity";
import { MAX_CHILDREN, MAX_NODES_PER_TREE } from "./limits";

function fail(field: string, message: string, code: "invalid_input" | "malformed_data" = "malformed_data"): never {
  throw new FrequencyFailure(code, message, [{ field, message }]);
}

export function parseTreeNode(value: unknown, field: string, depthHint: { nodes: number }): TreeNode {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    fail(field, `${field} must be an object with contractId and function.`);
  }
  const record = value as Record<string, unknown>;
  if (typeof record.contractId !== "string" || !isContractId(record.contractId)) {
    fail(`${field}.contractId`, `${field}.contractId must be a C… contract ID.`);
  }
  if (typeof record.function !== "string" || !isFunctionName(record.function)) {
    fail(`${field}.function`, `${field}.function must be a Soroban function name of 1 to 32 characters.`);
  }

  depthHint.nodes += 1;
  if (depthHint.nodes > MAX_NODES_PER_TREE) {
    fail(field, `${field} exceeds the ${MAX_NODES_PER_TREE} node bound for one tree.`, "invalid_input");
  }

  const truncated = record.truncated === true;
  if (record.truncated !== undefined && typeof record.truncated !== "boolean") {
    fail(`${field}.truncated`, `${field}.truncated must be a boolean when present.`);
  }

  let children: TreeNode[] = [];
  if (record.children !== undefined) {
    if (!Array.isArray(record.children)) {
      fail(`${field}.children`, `${field}.children must be an array.`);
    }
    if (record.children.length > MAX_CHILDREN) {
      fail(`${field}.children`, `${field}.children exceeds the ${MAX_CHILDREN} child bound.`, "invalid_input");
    }
    children = record.children.map((child, index) => parseTreeNode(child, `${field}.children[${index}]`, depthHint));
  } else if (!truncated) {
    children = [];
  }

  return {
    contractId: record.contractId,
    functionName: record.function,
    children,
    truncated
  };
}
