import { describe, expect, it } from "vitest";
import { coverageState } from "@/app/tools/refund-coverage/hooks/coverage-state";
import { runRefundCoverage } from "@/app/tools/refund-coverage/lib/refundCoverage";
describe("hook state transitions", () => {
  it("reset removes prior success and error results", () => {
    const result = runRefundCoverage([]);
    const success = coverageState({ status: "idle" }, { type: "success", result });
    expect(coverageState(success, { type: "reset" })).toEqual({ status: "idle" });
    const error = coverageState(success, { type: "error", error: { code: "invalid_input", message: "Bad row" } });
    expect(coverageState(error, { type: "reset" })).toEqual({ status: "idle" });
  });
});
