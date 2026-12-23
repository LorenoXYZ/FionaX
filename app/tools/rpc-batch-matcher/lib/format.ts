import { displayId } from "./id-identity";
import type { RpcRow } from "../types";
export function formatRow(row: RpcRow): string {
  return `${row.row}${row.method ? ` · ${row.method}` : ""} · ID ${displayId(row.id)}`;
}
