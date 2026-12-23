import type { RpcId } from "../types";

/** JSON-RPC IDs are typed: numeric 7 and string "7" are different calls. */
export function idKey(id: RpcId): string {
  return `${typeof id}:${String(id)}`;
}
export function displayId(id: RpcId | null | undefined): string {
  return id === undefined ? "(notification)" : id === null ? "null" : typeof id === "string" ? JSON.stringify(id) : String(id);
}
