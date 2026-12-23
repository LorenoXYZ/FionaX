import { describe, expect, it } from "vitest";
import {
  formatElapsed,
  formatGroupTitle,
  formatResultValue,
  formatSourceRef,
  formatStatus,
  formatTerminal
} from "@/app/tools/submission-timeline/lib/format";

describe("format helpers", () => {
  it("trims whitespace", () => {
    expect(formatResultValue("  example  ")).toBe("example");
  });

  it("prints exact elapsed milliseconds and missing terminals", () => {
    expect(formatElapsed(8000n)).toBe("8000 ms");
    expect(formatElapsed(0n)).toBe("0 ms");
    expect(formatElapsed(undefined)).toBe("no terminal result observed");
    expect(formatTerminal("SUCCESS")).toBe("SUCCESS");
    expect(formatTerminal(undefined)).toBe("none observed");
  });

  it("keeps hashes, statuses and row references intact", () => {
    expect(formatStatus("TRY_AGAIN_LATER")).toBe("TRY AGAIN LATER");
    expect(formatSourceRef(3, "a3")).toBe("row 3 · a3");
    expect(formatGroupTitle({ network: "testnet", hash: "ab" })).toBe("testnet · ab");
  });
});
