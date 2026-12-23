import { validateInput } from "../schema";
import { walkInvocations } from "./invocation-walk";
import { countCalls } from "./call-counts";
import { toToolError } from "./contractFrequency.errors";
import type { FrequencyOutcome, FrequencyResult } from "../types";
import { copy } from "../copy";

export function analyzeInvocations(raw: string): FrequencyResult {
  const input = validateInput(raw);
  const walk = walkInvocations(input);
  const counts = countCalls(walk);
  const empty = counts.rows.length === 0;
  const notes: string[] = [];
  if (empty) notes.push(copy.emptyResultBody);
  if (walk.incomplete) notes.push(copy.incompleteBody);
  return {
    network: input.network,
    walk,
    counts,
    empty,
    incomplete: walk.incomplete,
    notes
  };
}

export function runContractFrequency(raw: string): FrequencyOutcome {
  try {
    return { ok: true, result: analyzeInvocations(raw) };
  } catch (error) {
    return { ok: false, error: toToolError(error) };
  }
}
