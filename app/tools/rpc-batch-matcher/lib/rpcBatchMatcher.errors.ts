import type { ToolError } from "../types";
export function toToolError(): ToolError {
  return { code: "invalid_input", message: "Unable to inspect these logs. Check the JSON structure and try again." };
}
