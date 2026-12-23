import { describe, expect, it } from "vitest";
import { validateDataHistoryInput } from "@/app/tools/data-history/schema";
import { MAX_INPUT_CHARS } from "@/app/tools/data-history/types";
import { malformedJson, malformedBase64Document } from "./fixtures/malformed.fixture";
import { normalJson } from "./fixtures/normal.fixture";

describe("validateDataHistoryInput", () => {
  it("rejects empty input", () => {
    const result = validateDataHistoryInput("  ");
    expect(result.ok).toBe(false);
  });

  it("bounds input before parsing", () => {
    const result = validateDataHistoryInput("x".repeat(MAX_INPUT_CHARS + 1));
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.errors[0].code).toBe("too_large");
  });

  it("rejects secret seeds before treating the paste as JSON", () => {
    const seed = "SAKICEVQLYWGSOJS4WW7HZJWAHZVEEBS527LHK5V4MLJALYKICQCJXMW";
    const result = validateDataHistoryInput(`{"secret":"${seed}"}`);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.errors[0].code).toBe("secret_rejected");
  });

  it("parses the normal sample and rejects malformed JSON", () => {
    expect(validateDataHistoryInput(normalJson).ok).toBe(true);
    expect(validateDataHistoryInput(malformedJson).ok).toBe(false);
    expect(validateDataHistoryInput(JSON.stringify(malformedBase64Document)).ok).toBe(true);
  });

  it("preserves large integer paging tokens", () => {
    const raw = '{"paging_token":9007199254740993}';
    const result = validateDataHistoryInput(raw);
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.document.paging_token).toBe("9007199254740993");
  });
});
