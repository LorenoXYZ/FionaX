import type { EffectKind, PathStep } from "../types";
import { copy } from "../copy";

export function shortContract(id: string): string {
  if (id.length < 12) return id;
  return `${id.slice(0, 4)}…${id.slice(-4)}`;
}

export function formatPath(path: PathStep[]): string {
  if (path.length === 0) return copy.rootPath;
  return path.map((step) => `${shortContract(step.contractId)}.${step.functionName}`).join(" → ");
}

export function formatCount(value: number): string {
  return String(value);
}

export function formatLedger(ledger: string | null): string {
  return ledger ?? copy.missingLedger;
}

export function formatEffect(effect: EffectKind | null): string {
  if (effect === null) return copy.unknownEffect;
  return copy.effects[effect];
}

export function formatFunctionLabel(contractId: string, functionName: string): string {
  return `${shortContract(contractId)}.${functionName}`;
}
