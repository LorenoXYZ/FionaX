import { validateFixtureInput } from "../schema";
import { createMaskingMap } from "./masking-map";
import type { RedactionResult, ToolError } from "../types";
export function runFixtureRedaction(raw: string, paths: string): { ok: true; result: RedactionResult } | { ok: false; error: ToolError } {
  const parsed = validateFixtureInput(raw, paths);
  return parsed.ok ? createMaskingMap(parsed.input) : parsed;
}
