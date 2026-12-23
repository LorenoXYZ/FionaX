import { copy } from "@/app/tools/refund-coverage/copy";
export interface CsvRecord { row: number; cells: string[] }
export function parseCsv(raw: string): CsvRecord[] {
  const result: CsvRecord[] = [];
  let cells: string[] = [], field = "", quoted = false, closed = false, line = 1, start = 1;
  const pushRow = () => {
    cells.push(field);
    if (cells.some((cell) => cell !== "")) result.push({ row: start, cells });
    cells = []; field = ""; closed = false; start = line + 1;
  };
  for (let i = 0; i < raw.length; i++) {
    const char = raw[i];
    if (quoted) {
      if (char === '"' && raw[i + 1] === '"') { field += '"'; i++; }
      else if (char === '"') { quoted = false; closed = true; }
      else { field += char; if (char === "\n") line++; }
    } else if (char === '"') {
      if (field || closed) throw new Error(copy.validation.unexpectedQuote(line));
      quoted = true;
    } else if (char === ",") { cells.push(field); field = ""; closed = false; }
    else if (char === "\n") { pushRow(); line++; }
    else if (char === "\r" && raw[i + 1] === "\n") { /* CRLF handled by newline. */ }
    else { if (closed) throw new Error(copy.validation.trailingText(line)); field += char; }
  }
  if (quoted) throw new Error(copy.validation.unclosedQuote(start));
  if (field || cells.length || closed) { cells.push(field); result.push({ row: start, cells }); }
  return result;
}
