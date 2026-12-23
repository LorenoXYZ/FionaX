import { describe, expect, it } from "vitest";
import { runRefundCoverage } from "@/app/tools/refund-coverage/lib/refundCoverage";
describe("result states", () => {
  it("separates empty input from incomplete evidence", () => {
    expect(runRefundCoverage([]).status).toBe("empty");
    expect(runRefundCoverage([{ row: 2, type: "payment", id: "p", paymentId: "", amount: 1n, asset: "native", returnDestination: "dest", network: "testnet" }]).status).toBe("incomplete");
  });
});
