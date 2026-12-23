import { describe, expect, it } from "vitest";
import { runDataHistory } from "@/app/tools/data-history/lib/dataHistory";
import { quoteJsonIntegers } from "@/app/tools/data-history/lib/exact-json";
import { SAMPLE_ACCOUNT } from "@/app/tools/data-history/lib/sample";
import { normalDocument } from "./fixtures/normal.fixture";

describe("runDataHistory", () => {
  it("preserves network identity and account", () => {
    const result = runDataHistory(normalDocument);
    expect(result.network).toBe("testnet");
    expect(result.networkPassphrase).toBe("Test SDF Network ; September 2015");
    expect(result.accountId).toBe(SAMPLE_ACCOUNT);
  });

  it("quotes integers without changing strings", () => {
    expect(quoteJsonIntegers('{"id":"12","n":12}')).toBe('{"id":"12","n":"12"}');
  });

  it("rejects a passphrase that does not match the network", () => {
    expect(() =>
      runDataHistory({
        ...normalDocument,
        networkPassphrase: "Public Global Stellar Network ; September 2015"
      })
    ).toThrow();
  });
});
