import { idKey } from "./id-identity";
import type { RpcRow } from "../types";

export type RequestIndex = { calls: Map<string, RpcRow[]>; notifications: RpcRow[] };
export function indexRequests(requests: RpcRow[]): RequestIndex {
  const calls = new Map<string, RpcRow[]>();
  const notifications: RpcRow[] = [];
  for (const request of requests) {
    if (request.id === undefined) { notifications.push(request); continue; }
    const key = idKey(request.id as string | number);
    calls.set(key, [...(calls.get(key) ?? []), request]);
  }
  return { calls, notifications };
}
