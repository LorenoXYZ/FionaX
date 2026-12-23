import { describe, expect, it } from "vitest";
import { formatAccount, formatAsset, formatBalance, formatFlag, formatNetwork, formatRowRef } from "@/app/tools/funding-lineage/lib/format";
import { keys } from "./fixtures/keys.fixture";

describe("format helpers", () => {
  it("shortens accounts without changing the original identity in titles", () => {
    expect(formatAccount(keys.accountB)).toBe("GDWU…DIAG");
  });

  it("prints exact seven-place balances and native identity", () => {
    expect(formatBalance("1")).toBe("0.0000001 XLM");
    expect(formatAsset({ type: "native" })).toBe("XLM (native)");
    expect(formatAsset({ type: "credit_alphanum4", code: "USD", issuer: keys.root })).toContain(keys.root);
  });

  it("labels networks, flags, and row references", () => {
    expect(formatNetwork("mainnet")).toBe("Public network");
    expect(formatFlag("missing_ancestor")).toBe("Missing ancestor");
    expect(formatRowRef(2, "funder")).toBe("Row 2, field funder");
  });
});
