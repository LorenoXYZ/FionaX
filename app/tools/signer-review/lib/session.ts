import { validateSignerReviewInput } from "@/app/tools/signer-review/schema";
import { runSignerReview } from "@/app/tools/signer-review/lib/signerReview";
import { toToolError } from "@/app/tools/signer-review/lib/signerReview.errors";
import type { SignerReviewState, WindowFields } from "@/app/tools/signer-review/types";

export interface SignerReviewSession {
  document: string;
  window: WindowFields;
  state: SignerReviewState;
}

export function idleSession(): SignerReviewSession {
  return { document: "", window: { start: "", end: "" }, state: { status: "idle" } };
}

/** Load a document into the session and drop any previous result. */
export function loadSessionDocument(session: SignerReviewSession, document: string, window: WindowFields): SignerReviewSession {
  return { document, window, state: { status: "idle" } };
}

/** Replace the current paste. Old findings are not retained. */
export function replaceSessionDocument(session: SignerReviewSession, document: string): SignerReviewSession {
  return { ...session, document, state: { status: "idle" } };
}

/** Clear paste, window, and results. */
export function resetSession(): SignerReviewSession {
  return idleSession();
}

export function inspectSession(session: SignerReviewSession): SignerReviewSession {
  const validated = validateSignerReviewInput(session.document, session.window.start, session.window.end);
  if (!validated.ok) {
    return { ...session, state: { status: "error", error: validated.error } };
  }
  try {
    const result = runSignerReview(validated.input);
    if (result.kind === "empty") return { ...session, state: { status: "empty", result } };
    if (result.kind === "incomplete") return { ...session, state: { status: "incomplete", result } };
    return { ...session, state: { status: "success", result } };
  } catch (error) {
    return { ...session, state: { status: "error", error: toToolError(error) } };
  }
}

/** Generation-aware controller used by the hook so reset cannot revive old results. */
export function createSignerReviewController() {
  let generation = 0;
  let session = idleSession();

  return {
    getSession: () => session,
    getGeneration: () => generation,
    load(document: string, window: WindowFields) {
      generation += 1;
      session = loadSessionDocument(session, document, window);
      return session;
    },
    replace(document: string) {
      generation += 1;
      session = replaceSessionDocument(session, document);
      return session;
    },
    reset() {
      generation += 1;
      session = resetSession();
      return session;
    },
    inspect() {
      const token = ++generation;
      session = { ...session, state: { status: "loading" } };
      const next = inspectSession(session);
      if (token !== generation) return session;
      session = next;
      return session;
    }
  };
}
