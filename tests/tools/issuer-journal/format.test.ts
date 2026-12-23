import { describe, expect, it } from "vitest";
import { formatAmount, formatAsset, formatFlowKind, formatNetwork, formatRowReference } from "@/app/tools/issuer-journal/lib/format";
import { selectedAsset } from "@/tests/tools/issuer-journal/fixtures/normal.fixture";

describe("issuer journal formatting", () => {
  it("keeps seven decimal places and signed net movement", () => {
    expect(formatAmount(1n)).toBe("0.0000001");
    expect(formatAmount(900_000_000n)).toBe("90.0000000");
    expect(formatAmount(-10_000_000n)).toBe("-1.0000000");
  });

  it("preserves asset, network and row references", () => {
    expect(formatAsset(selectedAsset)).toContain(selectedAsset.issuer);
    expect(formatNetwork("testnet")).toBe("testnet");
    expect(formatNetwork("unspecified")).toBe("Network not stated");
    expect(formatFlowKind("issuer_to_holder")).toBe("Issuer to holder");
    expect(formatRowReference(2, "amount")).toBe("Input row 3, field amount");
  });
});
