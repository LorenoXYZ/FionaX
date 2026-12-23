import type { ToolError } from "../types";
export function toToolError(): ToolError {
  return { code: "invalid_input", field: "Horizon JSON", message: "Could not process this document. Check its format and limits." };
}
