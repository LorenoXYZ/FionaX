import { expect, it } from "vitest";
import { evaluate, idleState } from "@/app/tools/rpc-batch-matcher/hooks/useRpcBatchMatcher";
import { normal } from "./fixtures/normal.fixture";
it("clears a prior successful result when input is replaced or reset", () => {
  expect(evaluate(normal).status).toBe("success");
  expect(idleState()).toEqual({ status: "idle" });
  expect(evaluate({ requests: "{", responses: "" }).status).toBe("error");
});
