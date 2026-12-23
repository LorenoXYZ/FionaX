import { validateOfferLifetimeInput } from "@/app/tools/offer-lifetime/schema";
import { runOfferLifetime } from "@/app/tools/offer-lifetime/lib/offerLifetime";
import { toToolError } from "@/app/tools/offer-lifetime/lib/offerLifetime.errors";
import type { OfferLifetimeError, OfferLifetimeResult } from "@/app/tools/offer-lifetime/types";

export type OfferLifetimeState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "success"; result: OfferLifetimeResult }
  | { status: "empty"; result: OfferLifetimeResult }
  | { status: "error"; error: OfferLifetimeError };

export function createOfferLifetimeController() {
  let generation = 0;
  let state: OfferLifetimeState = { status: "idle" };
  const listeners = new Set<() => void>();

  function set(next: OfferLifetimeState) {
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
      const validated = validateOfferLifetimeInput(raw);
      if (!validated.ok) {
        set({ status: "error", error: validated.error });
        return;
      }
      set({ status: "loading" });
      await Promise.resolve();
      if (current !== generation) return;
      try {
        const result = runOfferLifetime(validated.input);
        if (current !== generation) return;
        if (result.empty && result.rowErrors.length > 0) {
          set({
            status: "error",
            error: {
              code: "malformed_data",
              message: result.rowErrors[0]?.message ?? "No usable offer events remained after validation.",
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
