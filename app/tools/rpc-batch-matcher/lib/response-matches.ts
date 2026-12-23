import { idKey } from "./id-identity";
import { indexRequests } from "./request-index";
import type { Finding, MatchResult, MethodSummary, ParsedInput, RpcRow } from "../types";

export function matchResponses(input: ParsedInput): MatchResult {
  const { calls, notifications } = indexRequests(input.requests);
  const replies = new Map<string, RpcRow[]>();
  const findings: Finding[] = notifications.map(request => ({ kind: "notification", request, note: "Notification has no reply ID." }));
  let uncorrelated = 0;
  for (const response of input.responses) {
    if (response.id === null || response.id === undefined) {
      uncorrelated++; findings.push({ kind: "uncorrelated", response, note: "Null ID cannot identify a request." }); continue;
    }
    const key = idKey(response.id);
    replies.set(key, [...(replies.get(key) ?? []), response]);
  }
  const summaries = new Map<string, MethodSummary>();
  const summary = (method: string) => {
    if (!summaries.has(method)) summaries.set(method, { method, success: 0, error: 0, unresolved: 0, duplicate: 0 });
    return summaries.get(method)!;
  };
  let duplicateIds = 0;
  for (const [key, requests] of calls) {
    const responses = replies.get(key) ?? [];
    if (requests.length > 1 || responses.length > 1) {
      duplicateIds++;
      for (const request of requests) { summary(request.method!).duplicate++; findings.push({ kind: "duplicate", request, note: `Ambiguous ID: ${requests.length} requests, ${responses.length} responses. No pairing attempted.` }); }
      for (const response of responses) findings.push({ kind: "duplicate", response, note: "Reply to an ambiguous ID; excluded from counts." });
    } else if (!responses.length) {
      summary(requests[0].method!).unresolved++;
      findings.push({ kind: "unresolved", request: requests[0], note: "No response with this typed ID." });
    } else {
      const response = responses[0];
      const kind = response.outcome!;
      summary(requests[0].method!)[kind]++;
      findings.push({ kind, request: requests[0], response, note: kind === "error" ? "RPC error response." : "Matched response." });
    }
    replies.delete(key);
  }
  for (const responses of replies.values()) {
    if (responses.length > 1) {
      duplicateIds++;
      for (const response of responses) findings.push({ kind: "duplicate", response, note: "Repeated reply ID with no matching request; excluded from counts." });
    } else {
      uncorrelated++;
      findings.push({ kind: "uncorrelated", response: responses[0], note: "No request with this typed ID." });
    }
  }
  for (const request of notifications) summary(request.method!);
  const ordered = [...summaries.values()].sort((a, b) => a.method.localeCompare(b.method));
  const state = calls.size === 0 && uncorrelated === 0 && duplicateIds === 0 ? "empty" : ordered.some(row => row.unresolved || row.duplicate) || uncorrelated || duplicateIds || !input.responses.length ? "incomplete" : "complete";
  return { summaries: ordered, findings, notifications: notifications.length, uncorrelated, duplicateIds, state, requests: input.requests, responses: input.responses };
}
