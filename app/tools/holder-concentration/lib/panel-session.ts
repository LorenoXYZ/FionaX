import { runHolderConcentration } from "@/app/tools/holder-concentration/lib/holderConcentration";
import { idleSession, reduceHolderSession, type PanelSession } from "@/app/tools/holder-concentration/lib/holder-state";
import { validateHolderConcentrationInput } from "@/app/tools/holder-concentration/schema";

export function createIdleSession(): PanelSession {
  return { ...idleSession, state: { status: "idle" } };
}

export function loadSample(session: PanelSession): PanelSession {
  return reduceHolderSession(session, { type: "loadSample" });
}

export function replaceDraft(session: PanelSession, draft: string): PanelSession {
  return reduceHolderSession(session, { type: "setDraft", draft });
}

export function resetSession(): PanelSession {
  return reduceHolderSession(idleSession, { type: "reset" });
}

export function analyzeSession(session: PanelSession): PanelSession {
  const started = reduceHolderSession(session, { type: "submitStart" });
  const validated = validateHolderConcentrationInput(started.draft, started.topN);
  if (!validated.ok) {
    return reduceHolderSession(started, { type: "submitError", error: validated.error });
  }
  const ran = runHolderConcentration(validated.input);
  if (!ran.ok) {
    return reduceHolderSession(started, { type: "submitError", error: ran.error });
  }
  return reduceHolderSession(started, { type: "submitSuccess", result: ran.result });
}
