import { describe, expect, it } from "vitest";
import { TokenEventLedgerFailure } from "@/app/tools/token-event-ledger/lib/tokenEventLedger.errors";
import { runTokenEventLedger } from "@/app/tools/token-event-ledger/lib/tokenEventLedger";
import { emptyEventsJson, topicsI128Event } from "./fixtures/boundary.fixture";
import { unrelatedOnlyJson } from "./fixtures/incomplete.fixture";
import { invalidAccountJson, secretJson } from "./fixtures/malformed.fixture";
import { SAMPLE_ACCOUNT } from "@/app/tools/token-event-ledger/lib/sample-catalog";
import { normalJson } from "./fixtures/normal.fixture";

describe("runTokenEventLedger", () => {
  it("builds a complete statement from the sample", () => {
    const result = runTokenEventLedger({ raw: normalJson, account: "" });
    expect(result.outcome).toBe("complete");
    expect(result.source).toBe("events");
    expect(result.network).toContain("Test SDF");
  });

  it("returns an empty result for an empty export", () => {
    const result = runTokenEventLedger({ raw: emptyEventsJson, account: "" });
    expect(result.outcome).toBe("empty");
    expect(result.statements).toHaveLength(0);
  });

  it("returns an empty result when every event is unrelated", () => {
    const result = runTokenEventLedger({ raw: unrelatedOnlyJson, account: "" });
    expect(result.outcome).toBe("empty");
    expect(result.exclusions[0]?.reason).toBe("unrelated");
  });

  it("accepts a decoded topics event inside an events wrapper", () => {
    const raw = JSON.stringify({ account: SAMPLE_ACCOUNT, events: [topicsI128Event] });
    const result = runTokenEventLedger({ raw, account: "" });
    expect(result.events[0]?.layout).toBe("topics-i128");
    expect(result.statements[0]?.netUnits).toBe("+12");
  });

  it("rejects a secret key without echoing it", () => {
    expect(() => runTokenEventLedger({ raw: secretJson, account: "" })).toThrow(TokenEventLedgerFailure);
    try {
      runTokenEventLedger({ raw: secretJson, account: "" });
    } catch (error) {
      expect(error).toBeInstanceOf(TokenEventLedgerFailure);
      if (error instanceof TokenEventLedgerFailure) {
        expect(error.code).toBe("secret_key");
        expect(error.message.includes(secretJson)).toBe(false);
      }
    }
  });

  it("rejects an invalid selected address with a field reference", () => {
    expect(() => runTokenEventLedger({ raw: invalidAccountJson, account: "" })).toThrow(TokenEventLedgerFailure);
    try {
      runTokenEventLedger({ raw: invalidAccountJson, account: "" });
    } catch (error) {
      expect(error).toBeInstanceOf(TokenEventLedgerFailure);
      if (error instanceof TokenEventLedgerFailure) {
        expect(error.refs).toContain("account");
      }
    }
  });
});
