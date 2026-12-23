import { describe, expect, it } from "vitest";
import { formatCoverage, formatLastUse, formatWeight, shortenKey } from "@/app/tools/signer-review/lib/format";

describe("format helpers", () => {
  it("shows unknown coverage and unobserved last use without inventing dates", () => {
    expect(formatCoverage({ start: null, end: null })).toBe("Coverage unknown → unknown");
    expect(formatLastUse(null)).toBe("unobserved in selected window");
    expect(formatWeight(null)).toBe("weight unknown");
  });

  it("shortens long keys for compact tables", () => {
    expect(shortenKey("GCFIRY65OQE7DFP5KLNS2PF2LVZMUZYJX4OZIEQ36N2IQANUB5XVYOJR")).toBe("GCFIRY65…XVYOJR");
  });
});
