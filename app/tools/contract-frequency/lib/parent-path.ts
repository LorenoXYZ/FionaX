import type { PathStep } from "../types";

/** Append the current contract and function to the retained parent path. */
export function extendParentPath(parentPath: PathStep[], contractId: string, functionName: string): PathStep[] {
  return [...parentPath, { contractId, functionName }];
}

export function pathEquals(left: PathStep[], right: PathStep[]): boolean {
  if (left.length !== right.length) return false;
  return left.every(
    (step, index) => step.contractId === right[index].contractId && step.functionName === right[index].functionName
  );
}
