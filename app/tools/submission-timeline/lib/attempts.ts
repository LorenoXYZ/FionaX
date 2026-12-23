import type { NormalizedAttempt, RpcMethod, SubmissionTimelineRow } from "@/app/tools/submission-timeline/types";
import { parseHash } from "@/app/tools/submission-timeline/lib/hashes";
import { parseNetwork } from "@/app/tools/submission-timeline/lib/networks";
import { parseMethod, parseStatus } from "@/app/tools/submission-timeline/lib/statuses";
import { parseTimestamp } from "@/app/tools/submission-timeline/lib/timestamps";
import { SubmissionTimelineFailure } from "@/app/tools/submission-timeline/lib/submissionTimeline.errors";

function asRecord(value: unknown): Record<string, unknown> | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  return value as Record<string, unknown>;
}

function firstString(...values: unknown[]): string | undefined {
  for (const value of values) {
    if (typeof value === "string" && value.trim()) return value;
  }
  return undefined;
}

function firstDefined(...values: unknown[]): unknown {
  for (const value of values) {
    if (value !== undefined && value !== null && value !== "") return value;
  }
  return undefined;
}

export function mergeAttemptFields(raw: unknown): Record<string, unknown> {
  const row = asRecord(raw);
  if (!row) throw new SubmissionTimelineFailure("malformed_data", "Each attempt must be a JSON object.");

  const request = asRecord(row.request);
  const response = asRecord(row.response);
  const result = asRecord(row.result) ?? asRecord(response?.result);
  const params = asRecord(row.params) ?? asRecord(request?.params);

  return {
    ...row,
    method: firstDefined(row.method, row.rpc_method, row.type, request?.method),
    status: firstDefined(row.status, result?.status),
    hash: firstDefined(row.hash, row.txHash, row.transactionHash, row.transaction_hash, result?.hash, params?.hash),
    timestamp: firstDefined(row.timestamp, row.observedAt, row.observed_at, row.time, row.created_at),
    network: firstDefined(row.network, row.networkPassphrase, row.network_passphrase),
    id: firstDefined(row.id, response?.id, request?.id)
  };
}

export function readMethodLabel(merged: Record<string, unknown>): string {
  return typeof merged.method === "string" && merged.method.trim() ? merged.method.trim() : "unknown";
}

export function parseAttempt(
  merged: Record<string, unknown>,
  source: SubmissionTimelineRow,
  index: number,
  fallbackNetwork?: string
): NormalizedAttempt {
  const method = parseMethod(merged.method);
  if (!method) {
    throw new SubmissionTimelineFailure("unsupported_variant", "This row is not a sendTransaction or getTransaction attempt.", "method");
  }
  const network = parseNetwork(merged.network ?? fallbackNetwork);
  const hash = parseHash(merged.hash);
  const timestamp = parseTimestamp(merged.timestamp);
  const status = parseStatus(method, merged.status);
  const id = firstString(merged.id);

  return {
    index,
    row: source.row,
    group: source.group,
    network,
    hash,
    timestamp: timestamp.display,
    timestampMs: timestamp.epochMs,
    method: method as RpcMethod,
    status,
    id
  };
}
