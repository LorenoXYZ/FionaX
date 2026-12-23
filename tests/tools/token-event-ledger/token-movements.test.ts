import { describe, expect, it } from "vitest";
import { findStatement, runTokenEventLedger } from "@/app/tools/token-event-ledger/lib/tokenEventLedger";
import { SAMPLE_ACCOUNT, SAMPLE_TOKEN_1, SAMPLE_TOKEN_2 } from "@/app/tools/token-event-ledger/lib/sample-catalog";
import { duplicateJson, selfTransferJson } from "./fixtures/boundary.fixture";
import { incompleteJson, twoContractsMissingDecimalsJson } from "./fixtures/incomplete.fixture";
import { normalExpected, normalJson } from "./fixtures/normal.fixture";

describe("token movements", () => {
  it("computes signed per-contract nets for the annotated sample", () => {
    const result = runTokenEventLedger({ raw: normalJson, account: "" });
    expect(result.account).toBe(SAMPLE_ACCOUNT);
    expect(result.events).toHaveLength(normalExpected.eventCount);
    expect(findStatement(result, SAMPLE_TOKEN_1)?.netUnits).toBe(normalExpected.token1Net);
    expect(findStatement(result, SAMPLE_TOKEN_2)?.netUnits).toBe(normalExpected.token2Net);
    expect(result.outcome).toBe("complete");
  });

  it("does not invent a net movement for a self-transfer", () => {
    const result = runTokenEventLedger({ raw: selfTransferJson, account: "" });
    expect(result.statements).toHaveLength(0);
    expect(result.outcome).toBe("empty");
    expect(result.exclusions.some((item) => item.reason === "self_transfer")).toBe(true);
    expect(result.events[0]?.rawUnits).toBe("25");
    expect(result.statements.some((statement) => statement.netUnits === "0" || statement.netUnits === "+0")).toBe(
      false
    );
  });

  it("excludes a duplicate event ID and counts the transfer once", () => {
    const result = runTokenEventLedger({ raw: duplicateJson, account: "" });
    expect(result.events).toHaveLength(1);
    expect(result.exclusions.some((item) => item.reason === "duplicate_event")).toBe(true);
    expect(findStatement(result, SAMPLE_TOKEN_1)?.netUnits).toBe("+10");
    expect(findStatement(result, SAMPLE_TOKEN_1)?.incomingUnits).toBe("10");
  });

  it("keeps movements separate across two token contracts", () => {
    const result = runTokenEventLedger({ raw: normalJson, account: SAMPLE_ACCOUNT });
    expect(result.statements).toHaveLength(2);
    expect(result.statements.map((statement) => statement.contract).sort()).toEqual(
      [SAMPLE_TOKEN_1, SAMPLE_TOKEN_2].sort()
    );
    expect(findStatement(result, SAMPLE_TOKEN_1)?.movements).toHaveLength(2);
    expect(findStatement(result, SAMPLE_TOKEN_2)?.movements).toHaveLength(1);
  });

  it("keeps raw integers when decimals are missing and does not invent them", () => {
    const result = runTokenEventLedger({ raw: incompleteJson, account: "" });
    const statement = findStatement(result, SAMPLE_TOKEN_1);
    expect(result.outcome).toBe("incomplete");
    expect(statement?.decimals).toBeNull();
    expect(statement?.decimalsMissing).toBe(true);
    expect(statement?.netUnits).toBe("+99");
    expect(result.events[0]?.rawUnits).toBe("99");
    expect(statement?.movements[0]?.rawUnits).toBe("99");
  });

  it("keeps missing-decimal contracts separate", () => {
    const result = runTokenEventLedger({ raw: twoContractsMissingDecimalsJson, account: "" });
    expect(result.statements).toHaveLength(2);
    expect(findStatement(result, SAMPLE_TOKEN_1)?.netUnits).toBe("+99");
    expect(findStatement(result, SAMPLE_TOKEN_2)?.netUnits).toBe("+4");
    expect(result.statements.every((statement) => statement.decimals === null)).toBe(true);
  });
});
