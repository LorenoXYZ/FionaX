import type { EffectKind } from "../types";

export function isCommitted(effect: EffectKind | null): boolean {
  return effect === "committed";
}

/** Attempts include uncommitted tries and failed attempts. */
export function isAttempt(effect: EffectKind | null): boolean {
  return effect === "attempted" || effect === "failed";
}

export function isFailed(effect: EffectKind | null): boolean {
  return effect === "failed";
}

export function isUnknownEffect(effect: EffectKind | null): boolean {
  return effect === null;
}
