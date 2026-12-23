import type { DriftOutcome, LedgerRef } from "../types";

export function formatLedger(value: string): string {
  return value;
}

export function formatLedgerRef(ref: LedgerRef): string {
  return `${ref.window} ledger ${ref.ledger} · ${ref.id}`;
}

export function formatOutcome(outcome: DriftOutcome): string {
  if (outcome === "stable") return "Stable shapes";
  if (outcome === "drift") return "Schema drift";
  if (outcome === "empty") return "Empty result";
  return "Incomplete evidence";
}

export function formatCount(value: number, noun: string): string {
  if (value === 1) return `${value} ${noun}`;
  if (noun.endsWith("y")) return `${value} ${noun.slice(0, -1)}ies`;
  return `${value} ${noun}s`;
}

export function formatSignature(signature: string): string {
  return signature;
}
