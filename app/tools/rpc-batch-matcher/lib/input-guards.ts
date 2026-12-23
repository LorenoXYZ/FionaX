import type { ToolError } from "../types";

export const MAX_BYTES = 128 * 1024;
export const MAX_ROWS = 500;
const sensitiveKey = /^(?:secret|secretkey|secretseed|stellarsecretkey|privatekey|signingkey|seed|seedphrase|mnemonic|passphrase)$/i;
const stellarSeed = /\bS[A-Z2-7]{55}\b/;

export function inputGuard(text: string, field: string): ToolError | null {
  if (new TextEncoder().encode(text).length > MAX_BYTES) return { code: "too_large", message: `${field}: limit is 128 KiB.` };
  if (stellarSeed.test(text)) return { code: "sensitive_input", message: `${field}: remove the Stellar secret key before continuing.` };
  // Skip quoted strings while inspecting JSON numeric tokens. Reject unsafe integers
  // before JSON.parse can silently round them, including numbers in result bodies.
  const tokens = text.match(/"(?:\\.|[^"\\])*"|-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?/g) ?? [];
  for (const token of tokens) {
    if (token.startsWith('"')) continue;
    const number = Number(token);
    if (!Number.isFinite(number) || (Number.isInteger(number) && !Number.isSafeInteger(number))) {
      return { code: "invalid_input", message: `${field}: number ${token} cannot be represented exactly; encode it as a JSON string.` };
    }
  }
  return null;
}
export function hasSensitiveKey(value: unknown): boolean {
  const pending: unknown[] = [value];
  while (pending.length) {
    const current = pending.pop();
    if (!current || typeof current !== "object") continue;
    for (const [key, item] of Object.entries(current)) {
      if (sensitiveKey.test(key.replace(/[_-]/g, ""))) return true;
      if (item && typeof item === "object") pending.push(item);
    }
  }
  return false;
}
