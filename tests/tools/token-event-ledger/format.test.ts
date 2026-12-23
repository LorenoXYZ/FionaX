import { describe, expect, it } from "vitest";
import {
  formatDecimals,
  formatDirection,
  formatLayout,
  formatRawUnits,
  formatResultValue,
  formatSignedUnits
} from "@/app/tools/token-event-ledger/lib/format";

describe("token event ledger formatting", () => {
  it("formats raw units without floating point", () => {
    expect(formatRawUnits("100")).toBe("100 raw units");
    expect(formatRawUnits(null)).toBe("—");
    expect(formatSignedUnits("+60")).toBe("+60 raw units");
    expect(formatSignedUnits("-40")).toBe("-40 raw units");
    expect(formatResultValue("  12  ")).toBe("12");
  });

  it("does not invent decimals", () => {
    expect(formatDecimals(null)).toBe("missing");
    expect(formatDecimals(7)).toBe("7");
    expect(formatLayout("flat")).toBe("flat");
    expect(formatDirection("in")).toBe("in");
  });
});
