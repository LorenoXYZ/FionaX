import { describe, expect, it } from "vitest";
import { createFundingLineageSession } from "@/app/tools/funding-lineage/lib/session";
import { incompleteDocument } from "./fixtures/incomplete.fixture";
import { normalPaste } from "./fixtures/normal.fixture";
import { keys } from "./fixtures/keys.fixture";

describe("funding lineage session reset", () => {
  it("clears a successful sample result and does not revive it after reset", () => {
    const session = createFundingLineageSession();
    const first = session.submit({
      raw: normalPaste.raw,
      account: normalPaste.account,
      network: normalPaste.network
    });
    expect(first.status).toBe("success");

    session.reset();
    expect(session.getState()).toEqual({ status: "idle" });

    const stale = session.finishSubmit(1, {
      raw: normalPaste.raw,
      account: normalPaste.account,
      network: normalPaste.network
    });
    expect(stale.status).toBe("idle");
  });

  it("replaces the previous result when new input is submitted after reset", () => {
    const session = createFundingLineageSession();
    session.submit({
      raw: normalPaste.raw,
      account: normalPaste.account,
      network: normalPaste.network
    });
    session.reset();
    const next = session.submit({
      raw: JSON.stringify(incompleteDocument),
      account: keys.accountB,
      network: "testnet"
    });
    expect(next.status).toBe("success");
    if (next.status === "success") {
      expect(next.result.status).toBe("incomplete");
      expect(next.result.earliestPath?.missingAncestor).toBe(keys.funderA);
    }
  });
});
