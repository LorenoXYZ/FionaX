import { describe, expect, it } from "vitest";
import { parseManageDataValue, parseSnapshotValue, validateDataName } from "@/app/tools/data-history/lib/data-writes";
import { name64, value64 } from "./fixtures/boundary.fixture";

describe("data writes", () => {
  it("accepts a 64-byte name and rejects 65 bytes", () => {
    expect(validateDataName(name64, "name").ok).toBe(true);
    const over = validateDataName("n".repeat(65), "name");
    expect(over.ok).toBe(false);
  });

  it("distinguishes a deletion from a zero-byte value", () => {
    const deleted = parseManageDataValue(null, "value");
    const zero = parseManageDataValue("", "value");
    expect(deleted.ok && deleted.operation).toBe("delete");
    expect(deleted.ok && deleted.value.kind).toBe("deleted");
    expect(zero.ok && zero.operation).toBe("set");
    expect(zero.ok && zero.value.kind === "bytes" && zero.value.byteLength).toBe(0);
  });

  it("accepts a 64-byte value and rejects invalid base64", () => {
    const max = parseManageDataValue(value64, "value");
    expect(max.ok && max.value.kind === "bytes" && max.value.byteLength).toBe(64);
    expect(parseManageDataValue("%%%", "value", 1).ok).toBe(false);
  });

  it("treats an absent snapshot as missing rather than deleted bytes", () => {
    const snapshot = parseSnapshotValue({ present: false });
    expect(snapshot.ok && snapshot.value.kind).toBe("absent");
  });

  it("marks a missing value field as incomplete", () => {
    const missing = parseManageDataValue(undefined, "records[0].value", 1);
    expect(missing.ok).toBe(false);
    expect(!missing.ok && missing.incomplete).toBe(true);
  });
});
