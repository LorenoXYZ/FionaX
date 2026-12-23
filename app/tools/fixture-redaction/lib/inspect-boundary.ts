import type { ToolError } from "../types";
import { escapePointer } from "./field-paths";
const blockedKey = /secret|seed|private|password|mnemonic|api.?key|access.?token|auth.?token|bearer/i;
const stellarSeed = /\bS[A-Z2-7]{55}\b/;
export function inspectBoundary(root: unknown): ToolError | null {
  let nodes = 0;
  function visit(value: unknown, path: string, depth: number): ToolError | null {
    if (++nodes > 3000) return { code: "invalid_input", field: path || "/", message: "The document exceeds 3,000 values." };
    if (depth > 12) return { code: "invalid_input", field: path || "/", message: "Nesting exceeds 12 levels." };
    if (typeof value === "string") {
      if (value.length > 10_000) return { code: "invalid_input", field: path, message: "Text value exceeds 10,000 characters." };
      if (stellarSeed.test(value)) return { code: "invalid_input", field: path, message: "A Stellar seed is present. Remove it before using this tool." };
    }
    if (Array.isArray(value)) {
      if (value.length > 500) return { code: "invalid_input", field: path || "/", message: "Array exceeds 500 items." };
      for (let i = 0; i < value.length; i++) { const error = visit(value[i], `${path}/${i}`, depth + 1); if (error) return error; }
    } else if (value && typeof value === "object") {
      for (const [key, child] of Object.entries(value)) {
        const childPath = `${path}/${escapePointer(key)}`;
        if (key.length > 120) return { code: "invalid_input", field: childPath, message: "Field name exceeds 120 characters." };
        if (blockedKey.test(key) || /^(?:passphrase|token)$/i.test(key)) return { code: "invalid_input", field: childPath, message: "A sensitive field name is present. Remove it before using this tool." };
        const error = visit(child, childPath, depth + 1); if (error) return error;
      }
    }
    return null;
  }
  return visit(root, "", 0);
}
