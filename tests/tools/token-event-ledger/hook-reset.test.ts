import { describe, expect, it } from "vitest";
import { createTokenEventLedgerSession } from "@/app/tools/token-event-ledger/hooks/token-event-ledger-session";
import { incompleteJson } from "./fixtures/incomplete.fixture";
import { normalJson } from "./fixtures/normal.fixture";

describe("token event ledger session reset", () => {
  it("clears a successful result and does not reuse it", () => {
    const session = createTokenEventLedgerSession();
    const first = session.submit(normalJson);
    expect(first.status).toBe("success");
    if (first.status === "success") {
      expect(first.result.events).toHaveLength(3);
    }
    const idle = session.reset();
    expect(idle.status).toBe("idle");
    expect(session.getState().status).toBe("idle");
    const second = session.submit(incompleteJson);
    expect(second.status).toBe("success");
    if (second.status === "success") {
      expect(second.result.outcome).toBe("incomplete");
      expect(second.result.events[0]?.rawUnits).toBe("99");
      expect(second.result.events[0]?.eventId).not.toBe("evt-c1-in-1");
    }
  });

  it("reset after an error returns idle without the previous error", () => {
    const session = createTokenEventLedgerSession();
    const failed = session.submit("{");
    expect(failed.status).toBe("error");
    session.reset();
    expect(session.getState()).toEqual({ status: "idle" });
  });
});
