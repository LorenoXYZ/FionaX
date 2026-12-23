import type { ToolError } from "../types";
export function escapePointer(segment: string): string {
  return segment.replaceAll("~", "~0").replaceAll("/", "~1");
}
export function parseFieldPaths(raw: string): { ok: true; paths: string[] } | { ok: false; error: ToolError } {
  const lines = raw.split(/\r?\n/);
  if (lines.length > 30) return { ok: false, error: { code: "invalid_input", field: "Additional fields", message: "Use at most 30 field paths." } };
  const paths: string[] = [];
  for (let i = 0; i < lines.length; i++) {
    const path = lines[i].trim();
    if (!path) continue;
    if (!path.startsWith("/") || /~(?![01])/.test(path)) return { ok: false, error: { code: "invalid_input", field: `Additional fields, row ${i + 1}`, message: "Use a JSON Pointer starting with /; escape ~ as ~0 and / as ~1." } };
    if (path.length > 300) return { ok: false, error: { code: "invalid_input", field: `Additional fields, row ${i + 1}`, message: "The path is too long (300 character limit)." } };
    if (!paths.includes(path)) paths.push(path);
  }
  return { ok: true, paths };
}
