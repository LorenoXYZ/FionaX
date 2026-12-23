import { describe, expect, it } from "vitest";
import { formatRowRef, formatStoredValue } from "@/app/tools/data-history/lib/format";

describe("formatStoredValue", () => {
  it("labels absent, deleted and zero-byte values differently", () => {
    expect(formatStoredValue({ kind: "absent" })).toContain("absent");
    expect(formatStoredValue({ kind: "deleted" })).toBe("deleted");
    expect(formatStoredValue({ kind: "bytes", byteLength: 0, base64: "", hex: "", text: "" })).toContain("zero-byte");
  });

  it("includes row and field references", () => {
    expect(formatRowRef(2, "records[1].value")).toBe("Row 2 · records[1].value");
  });
});
