import { describe, expect, it } from "vitest";
import { DriftFailure } from "@/app/tools/event-schema-drift/lib/eventSchemaDrift.errors";
import {
  eventFamily,
  eventSignature,
  shapesMatch,
  signatureOfValue
} from "@/app/tools/event-schema-drift/lib/event-shapes";
import { readDecodedValue } from "@/app/tools/event-schema-drift/lib/decoded-value";
import { nestedReorderDocument } from "./fixtures/normal.fixture";
import { nestedAtLimit } from "./fixtures/boundary.fixture";
import { unknownTypeDocument } from "./fixtures/malformed.fixture";

describe("event shapes", () => {
  it("ignores scalar values and keeps type names", () => {
    const left = readDecodedValue({ type: "i128", value: "1" }, "data", 1);
    const right = readDecodedValue({ type: "i128", value: "99" }, "data", 1);
    expect(signatureOfValue(left)).toBe("i128");
    expect(shapesMatch(left, right)).toBe(true);
  });

  it("treats reordered nested maps with the same keys and value types as one shape", () => {
    const baseline = nestedReorderDocument.baseline.events[0].data;
    const comparison = nestedReorderDocument.comparison.events[0].data;
    const left = readDecodedValue(baseline, "baseline.data", 1);
    const right = readDecodedValue(comparison, "comparison.data", 1);
    expect(signatureOfValue(left)).toBe(signatureOfValue(right));
    expect(signatureOfValue(left)).toBe("map{symbol:flag:bool,symbol:meta:map{symbol:a:u32,symbol:b:u32}}");
  });

  it("keeps vector element types in order", () => {
    const u32s = readDecodedValue(
      { type: "vec", value: [{ type: "u32", value: "1" }, { type: "u32", value: "2" }] },
      "data",
      1
    );
    const i128s = readDecodedValue(
      { type: "vec", value: [{ type: "i128", value: "1" }, { type: "i128", value: "2" }] },
      "data",
      1
    );
    expect(signatureOfValue(u32s)).toBe("vec<u32,u32>");
    expect(signatureOfValue(i128s)).toBe("vec<i128,i128>");
    expect(shapesMatch(u32s, i128s)).toBe(false);
  });

  it("names the family from the first symbol topic", () => {
    const topics = [readDecodedValue({ type: "symbol", value: "transfer" }, "t0", 1)];
    expect(eventFamily(topics)).toBe("transfer");
    const derived = eventSignature(
      topics,
      readDecodedValue({ type: "void", value: null }, "data", 1),
      "row"
    );
    expect(derived.signature).toBe("[symbol]|void");
  });

  it("accepts nesting at the documented bound", () => {
    const data = nestedAtLimit().baseline.events[0].data;
    expect(() => readDecodedValue(data, "data", 1)).not.toThrow();
  });

  it("rejects an unsupported decoded type with a field path", () => {
    const data = unknownTypeDocument.baseline.events[0].data;
    expect(() => readDecodedValue(data, "baseline.events[0].data", 1)).toThrow(DriftFailure);
    try {
      readDecodedValue(data, "baseline.events[0].data", 1);
    } catch (error) {
      expect(error).toBeInstanceOf(DriftFailure);
      expect((error as DriftFailure).issues[0]?.path).toBe("baseline.events[0].data.type");
    }
  });
});
