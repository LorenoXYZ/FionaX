import { Keypair } from "@stellar/stellar-sdk";
import { describe, expect, it } from "vitest";
import { MAX_INPUT_CHARS } from "@/app/tools/funding-lineage/lib/limits";
import { validateFundingLineageInput } from "@/app/tools/funding-lineage/schema";
import { FundingLineageFailure } from "@/app/tools/funding-lineage/types";
import { malformedDocument, malformedJson } from "./fixtures/malformed.fixture";
import { normalPaste } from "./fixtures/normal.fixture";
import { keys } from "./fixtures/keys.fixture";

describe("validateFundingLineageInput", () => {
  it("accepts the annotated sample", () => {
    const input = validateFundingLineageInput({
      raw: normalPaste.raw,
      account: normalPaste.account,
      network: normalPaste.network
    });
    expect(input.network).toBe("testnet");
    expect(input.records).toHaveLength(6);
    expect(input.roots).toEqual([keys.root]);
  });

  it("rejects oversized input before parsing", () => {
    expect(() =>
      validateFundingLineageInput({
        raw: "x".repeat(MAX_INPUT_CHARS + 1),
        account: keys.accountB,
        network: "testnet"
      })
    ).toThrow(FundingLineageFailure);
  });

  it("rejects secret seeds without echoing them", () => {
    const secret = Keypair.fromRawEd25519Seed(Buffer.alloc(32, 9)).secret();
    try {
      validateFundingLineageInput({
        raw: `{"note":"${secret}"}`,
        account: keys.accountB,
        network: "testnet"
      });
      throw new Error("expected secret rejection");
    } catch (error) {
      expect(error).toBeInstanceOf(FundingLineageFailure);
      expect((error as FundingLineageFailure).code).toBe("secret_rejected");
      expect((error as FundingLineageFailure).message).not.toContain(secret);
    }
  });

  it("reports malformed JSON and row field references", () => {
    expect(() =>
      validateFundingLineageInput({ raw: malformedJson, account: keys.accountB, network: "testnet" })
    ).toThrow(/valid JSON/);

    expect(() =>
      validateFundingLineageInput({
        raw: JSON.stringify(malformedDocument),
        account: keys.accountB,
        network: "testnet"
      })
    ).not.toThrow();
  });
});
