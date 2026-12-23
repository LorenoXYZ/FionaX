import type { ToolError } from "../types";
export function toToolError(error: unknown): ToolError {
  return { code: "invalid_input", message: error instanceof Error ? error.message : "Unable to compare this input." };
}
