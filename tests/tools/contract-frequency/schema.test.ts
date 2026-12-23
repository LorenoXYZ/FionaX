import { describe, expect, it } from "vitest";
import { validateInput } from "@/app/tools/contract-frequency/schema";
import { FrequencyFailure } from "@/app/tools/contract-frequency/types";
import { normalExport } from "./fixtures/normal.fixture";
import { emptyExport, oversizedInput } from "./fixtures/boundary.fixture";
import {
  invalidContractExport,
  notJson,
  numericLedgerExport,
  secretSeed,
  unsupportedNetworkExport
} from "./fixtures/malformed.fixture";

describe("invocation export validation", () => {
  it("accepts the annotated sample", () => {
    expect(validateInput(normalExport).network).toBe("testnet");
  });

  it("accepts an empty invocation list", () => {
    expect(validateInput(emptyExport).invocations).toEqual([]);
  });

  it("rejects a secret seed before parsing and does not echo it", () => {
    try {
      validateInput(secretSeed);
      throw new Error("expected rejection");
    } catch (error) {
      expect(error).toBeInstanceOf(FrequencyFailure);
      expect((error as FrequencyFailure).code).toBe("secret_rejected");
      expect((error as FrequencyFailure).message).not.toContain(secretSeed);
    }
  });

  it("rejects oversized input before parsing", () => {
    expect(() => validateInput(oversizedInput)).toThrow(FrequencyFailure);
    try {
      validateInput(oversizedInput);
    } catch (error) {
      expect((error as FrequencyFailure).code).toBe("too_large");
    }
  });

  it("reports a field reference for a malformed contract ID", () => {
    try {
      validateInput(invalidContractExport);
      throw new Error("expected rejection");
    } catch (error) {
      expect((error as FrequencyFailure).issues[0]?.field).toBe("invocations[0].root.contractId");
    }
  });

  it("rejects non-JSON, numeric ledgers and unsupported networks", () => {
    expect(() => validateInput(notJson)).toThrow(FrequencyFailure);
    expect(() => validateInput(numericLedgerExport)).toThrow(FrequencyFailure);
    try {
      validateInput(unsupportedNetworkExport);
    } catch (error) {
      expect((error as FrequencyFailure).code).toBe("unsupported_variant");
    }
  });
});
