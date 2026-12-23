import { describe, expect, it } from "vitest";
import { formatCount, formatLedger, formatLedgerRef, formatOutcome, formatSignature } from "@/app/tools/event-schema-drift/lib/format";

describe("format helpers", () => {
  it("keeps ledger strings exact", () => {
    expect(formatLedger("4294967295")).toBe("4294967295");
  });

  it("labels outcomes and counts", () => {
    expect(formatOutcome("drift")).toBe("Schema drift");
    expect(formatOutcome("empty")).toBe("Empty result");
    expect(formatOutcome("incomplete")).toBe("Incomplete evidence");
    expect(formatCount(1, "family")).toBe("1 family");
    expect(formatCount(2, "family")).toBe("2 families");
  });

  it("renders source references and signatures as text", () => {
    expect(formatLedgerRef({ window: "comparison", ledger: "1108", id: "c-2", path: "comparison.events[1]" })).toBe(
      "comparison ledger 1108 · c-2"
    );
    expect(formatSignature("[symbol]|vec<i128,i128>")).toBe("[symbol]|vec<i128,i128>");
  });
});
