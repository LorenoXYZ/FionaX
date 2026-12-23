import { describe, expect, it } from "vitest";
import { parseTransferEvents } from "@/app/tools/token-event-ledger/lib/transfer-events";
import { TokenEventLedgerFailure } from "@/app/tools/token-event-ledger/lib/tokenEventLedger.errors";
import { SAMPLE_TOKEN_1 } from "@/app/tools/token-event-ledger/lib/sample-catalog";
import { cap67Event, duplicateEvents, maxUnitsEvent, topicsI128Event, topicsMapEvent } from "./fixtures/boundary.fixture";
import { missingDecimalsEvent } from "./fixtures/incomplete.fixture";
import { floatAmountJson, missingAmountJson } from "./fixtures/malformed.fixture";
import { normalEvents } from "./fixtures/normal.fixture";

describe("parseTransferEvents", () => {
  it("retains contract, event ID, sender, destination and raw units for the flat layout", () => {
    const result = parseTransferEvents(normalEvents, "Test SDF Network ; September 2015");
    expect(result.exclusions).toEqual([]);
    expect(result.events).toHaveLength(3);
    expect(result.events[0]?.contract).toBe(SAMPLE_TOKEN_1);
    expect(result.events[0]?.eventId).toBe("evt-c1-in-1");
    expect(result.events[0]?.sender).toBe(normalEvents[0]?.from);
    expect(result.events[0]?.destination).toBe(normalEvents[0]?.to);
    expect(result.events[0]?.rawUnits).toBe("100");
    expect(result.events[0]?.layout).toBe("flat");
  });

  it("recognizes decoded CAP-46 topics with i128 data", () => {
    const result = parseTransferEvents([topicsI128Event], null);
    expect(result.events[0]?.layout).toBe("topics-i128");
    expect(result.events[0]?.rawUnits).toBe("12");
    expect(result.events[0]?.decimals).toBe(7);
  });

  it("recognizes a map amount payload", () => {
    const result = parseTransferEvents([topicsMapEvent], null);
    expect(result.events[0]?.layout).toBe("topics-map");
    expect(result.events[0]?.rawUnits).toBe("3");
  });

  it("recognizes a CAP-67 fourth topic", () => {
    const result = parseTransferEvents([cap67Event], null);
    expect(result.events[0]?.layout).toBe("cap67");
    expect(result.events[0]?.asset).toBe("USDC:TEST");
    expect(result.events[0]?.rawUnits).toBe("8");
  });

  it("keeps the maximum i128 raw unit string", () => {
    const result = parseTransferEvents([maxUnitsEvent], null);
    expect(result.events[0]?.rawUnits).toBe("170141183460469231731687303715884105727");
  });

  it("excludes a duplicate event ID after the first recognized row", () => {
    const result = parseTransferEvents(duplicateEvents, null);
    expect(result.events).toHaveLength(1);
    expect(result.exclusions).toHaveLength(1);
    expect(result.exclusions[0]?.reason).toBe("duplicate_event");
    expect(result.events[0]?.rawUnits).toBe("10");
  });

  it("keeps raw units when decimals are missing", () => {
    const result = parseTransferEvents([missingDecimalsEvent], null);
    expect(result.events[0]?.rawUnits).toBe("99");
    expect(result.events[0]?.decimals).toBeNull();
    expect(result.events[0]?.incompleteFields).toContain("events[0].decimals");
  });

  it("fails a missing amount with a field reference", () => {
    const rows = JSON.parse(missingAmountJson).events as unknown[];
    expect(() => parseTransferEvents(rows, null)).toThrow(TokenEventLedgerFailure);
    try {
      parseTransferEvents(rows, null);
    } catch (error) {
      expect(error).toBeInstanceOf(TokenEventLedgerFailure);
      if (error instanceof TokenEventLedgerFailure) {
        expect(error.refs.some((ref) => ref.includes("events[0]"))).toBe(true);
      }
    }
  });

  it("rejects a fractional amount string", () => {
    const rows = JSON.parse(floatAmountJson).events as unknown[];
    expect(() => parseTransferEvents(rows, null)).toThrow(TokenEventLedgerFailure);
  });
});
