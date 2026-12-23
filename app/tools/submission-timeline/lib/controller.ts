import { validateSubmissionTimelineInput } from "@/app/tools/submission-timeline/schema";
import { runSubmissionTimeline } from "@/app/tools/submission-timeline/lib/submissionTimeline";
import { toToolError } from "@/app/tools/submission-timeline/lib/submissionTimeline.errors";
import type { SubmissionTimelineError, SubmissionTimelineResult } from "@/app/tools/submission-timeline/types";

export type SubmissionTimelineState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "success"; result: SubmissionTimelineResult }
  | { status: "empty"; result: SubmissionTimelineResult }
  | { status: "error"; error: SubmissionTimelineError };

export function createSubmissionTimelineController() {
  let generation = 0;
  let state: SubmissionTimelineState = { status: "idle" };
  const listeners = new Set<() => void>();

  function set(next: SubmissionTimelineState) {
    state = next;
    listeners.forEach((listener) => listener());
  }

  return {
    getState: () => state,
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    async submit(raw: string) {
      const current = ++generation;
      const validated = validateSubmissionTimelineInput(raw);
      if (!validated.ok) {
        set({ status: "error", error: validated.error });
        return;
      }
      set({ status: "loading" });
      await Promise.resolve();
      if (current !== generation) return;
      try {
        const result = runSubmissionTimeline(validated.input);
        if (current !== generation) return;
        if (result.empty && result.rowErrors.length > 0) {
          set({
            status: "error",
            error: {
              code: "malformed_data",
              message: result.rowErrors[0]?.message ?? "No usable RPC attempts remained after validation.",
              fieldErrors: result.rowErrors
            }
          });
          return;
        }
        set(result.empty ? { status: "empty", result } : { status: "success", result });
      } catch (error) {
        if (current === generation) set({ status: "error", error: toToolError(error) });
      }
    },
    reset() {
      generation += 1;
      set({ status: "idle" });
    }
  };
}
