import type { AttemptStatus, RpcMethod, StatusTimeline, TerminalStatus } from "@/app/tools/submission-timeline/types";

export function formatResultValue(value: string): string {
  return value.trim();
}

export function formatHash(hash: string): string {
  return hash;
}

export function formatNetwork(network: string): string {
  return network;
}

export function formatMethod(method: RpcMethod): string {
  return method;
}

export function formatStatus(status: AttemptStatus): string {
  return status.replaceAll("_", " ");
}

export function formatElapsed(elapsedMs?: bigint): string {
  if (elapsedMs === undefined) return "no terminal result observed";
  return `${elapsedMs.toString()} ms`;
}

export function formatTerminal(status?: TerminalStatus): string {
  return status ?? "none observed";
}

export function formatSourceRef(row: number, id?: string): string {
  return id ? `row ${row} · ${id}` : `row ${row}`;
}

export function formatGroupTitle(timeline: Pick<StatusTimeline, "network" | "hash">): string {
  return `${timeline.network} · ${timeline.hash}`;
}

export function formatCount(count: number, singular: string, plural: string): string {
  return `${count} ${count === 1 ? singular : plural}`;
}
