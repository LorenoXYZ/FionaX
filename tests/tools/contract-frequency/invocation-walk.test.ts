import { describe, expect, it } from "vitest";
import { validateInput } from "@/app/tools/contract-frequency/schema";
import { walkInvocations } from "@/app/tools/contract-frequency/lib/invocation-walk";
import { MAX_DEPTH } from "@/app/tools/contract-frequency/lib/limits";
import { SAMPLE_CONTRACT_A, SAMPLE_CONTRACT_B } from "./fixtures/normal.fixture";
import { maxDepthExport, overDepthExport } from "./fixtures/boundary.fixture";
import { missingEffectExport, recursiveExport, truncatedExport } from "./fixtures/incomplete.fixture";

describe("invocation walk", () => {
  it("retains the parent path for nested contracts and functions", () => {
    const walk = walkInvocations(validateInput(recursiveExport));
    const nested = walk.nodes.find((node) => node.functionName === "transfer");
    expect(nested?.parentPath).toEqual([
      { contractId: SAMPLE_CONTRACT_B, functionName: "swap" },
      { contractId: SAMPLE_CONTRACT_B, functionName: "swap" }
    ]);
    expect(nested?.depth).toBe(2);
  });

  it("keeps every node on a tree that sits on the depth bound", () => {
    const walk = walkInvocations(validateInput(maxDepthExport));
    expect(walk.nodes).toHaveLength(MAX_DEPTH + 1);
    expect(walk.nodes.at(-1)?.depth).toBe(MAX_DEPTH);
    expect(walk.incomplete).toBe(false);
  });

  it("excludes a node past the depth bound and keeps the parent path", () => {
    const walk = walkInvocations(validateInput(overDepthExport));
    expect(walk.nodes).toHaveLength(MAX_DEPTH + 1);
    expect(walk.incomplete).toBe(true);
    expect(walk.exclusions[0]?.reason).toBe("depth_bound");
    expect(walk.exclusions[0]?.parentPath).toHaveLength(MAX_DEPTH + 1);
    expect(walk.exclusions[0]?.parentPath[0]).toEqual({ contractId: SAMPLE_CONTRACT_A, functionName: "step" });
  });

  it("stops at a truncated subtree and records incomplete evidence", () => {
    const walk = walkInvocations(validateInput(truncatedExport));
    expect(walk.nodes).toHaveLength(1);
    expect(walk.nodes[0]?.truncated).toBe(true);
    expect(walk.exclusions[0]?.reason).toBe("truncated_subtree");
    expect(walk.incomplete).toBe(true);
  });

  it("walks a missing effect and marks the evidence incomplete", () => {
    const walk = walkInvocations(validateInput(missingEffectExport));
    expect(walk.nodes[0]?.effect).toBeNull();
    expect(walk.exclusions.some((item) => item.reason === "missing_effect")).toBe(true);
  });
});
