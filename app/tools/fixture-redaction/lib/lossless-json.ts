import type { ToolError } from "../types";
const marker = "__FIONAX_RAW_INTEGER_";
export function parseLosslessJson(raw: string): { ok: true; value: unknown; integers: string[] } | { ok: false; error: ToolError } {
  if (raw.includes(marker)) return { ok: false, error: { code: "invalid_input", field: "Horizon JSON", message: "Input contains a reserved marker." } };
  const integers: string[] = [];
  let rewritten = "", inString = false, escaped = false;
  for (let i = 0; i < raw.length;) {
    const ch = raw[i];
    if (inString) {
      rewritten += ch;
      if (escaped) escaped = false;
      else if (ch === "\\") escaped = true;
      else if (ch === '"') inString = false;
      i++;
    } else if (ch === '"') { inString = true; rewritten += ch; i++; }
    else if (ch === "-" || /[0-9]/.test(ch)) {
      const match = raw.slice(i).match(/^-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?/);
      if (!match) { rewritten += ch; i++; continue; }
      const token = match[0];
      if (/^-?(?:0|[1-9]\d*)$/.test(token) && (BigInt(token) > BigInt(Number.MAX_SAFE_INTEGER) || BigInt(token) < BigInt(Number.MIN_SAFE_INTEGER))) {
        rewritten += `"${marker}${integers.length}__"`;
        integers.push(token);
      } else rewritten += token;
      i += token.length;
    } else { rewritten += ch; i++; }
  }
  try { return { ok: true, value: JSON.parse(rewritten) as unknown, integers }; }
  catch (error) {
    const detail = error instanceof Error ? error.message : "";
    const line = detail.match(/line (\d+) column (\d+)/i);
    const position = detail.match(/position (\d+)/i);
    const before = position ? raw.slice(0, Number(position[1])) : "";
    const row = line ? Number(line[1]) : position ? before.split("\n").length : null;
    const column = line ? Number(line[2]) : position ? before.length - before.lastIndexOf("\n") : null;
    const where = row ? ` near row ${row}, column ${column}` : "";
    return { ok: false, error: { code: "invalid_input", field: row ? `Horizon JSON, row ${row}` : "Horizon JSON", message: `Invalid JSON${where}. Check commas, quotes and brackets.` } };
  }
}
export function stringifyLosslessJson(value: unknown, integers: string[]): string {
  return JSON.stringify(value, null, 2).replace(/"__FIONAX_RAW_INTEGER_(\d+)__"/g, (_, index: string) => integers[Number(index)]);
}
