"use client";

import { useRef, useState } from "react";
import { validateIssuerJournalInput, type FormFields } from "@/app/tools/issuer-journal/schema";
import { runIssuerJournal } from "@/app/tools/issuer-journal/lib/issuerJournal";
import { toToolError } from "@/app/tools/issuer-journal/lib/issuerJournal.errors";
import { idleState, reduceIssuerJournalState } from "@/app/tools/issuer-journal/lib/state";
import type { IssuerJournalState } from "@/app/tools/issuer-journal/types";

export function useIssuerJournal() {
  const [state, setState] = useState<IssuerJournalState>(idleState);
  const generation = useRef(0);

  function reset() {
    generation.current += 1;
    setState((current) => reduceIssuerJournalState(current, { type: "reset" }));
  }

  async function submit(raw: string, fields: FormFields = {}) {
    const current = ++generation.current;
    const validated = validateIssuerJournalInput(raw, fields);
    if (!validated.ok) {
      setState((prev) => reduceIssuerJournalState(prev, { type: "submit_error", error: validated.error }));
      return;
    }
    setState((prev) => reduceIssuerJournalState(prev, { type: "submit_start" }));
    await new Promise<void>((resolve) => setTimeout(resolve, 0));
    if (current !== generation.current) return;
    try {
      const result = runIssuerJournal(validated.input);
      if (current === generation.current) {
        setState((prev) => reduceIssuerJournalState(prev, { type: "submit_success", result }));
      }
    } catch (error) {
      if (current === generation.current) {
        setState((prev) => reduceIssuerJournalState(prev, { type: "submit_error", error: toToolError(error) }));
      }
    }
  }

  return { state, submit, reset };
}
