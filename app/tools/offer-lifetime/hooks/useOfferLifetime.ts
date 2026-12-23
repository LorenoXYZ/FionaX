"use client";

import { useRef, useState } from "react";
import { validateOfferLifetimeInput } from "@/app/tools/offer-lifetime/schema";
import { runOfferLifetime } from "@/app/tools/offer-lifetime/lib/offerLifetime";
import { toToolError } from "@/app/tools/offer-lifetime/lib/offerLifetime.errors";
import type { OfferLifetimeState } from "@/app/tools/offer-lifetime/lib/controller";

export function useOfferLifetime() {
  const [state, setState] = useState<OfferLifetimeState>({ status: "idle" });
  const generation = useRef(0);

  function reset() {
    generation.current += 1;
    setState({ status: "idle" });
  }

  async function submit(raw: string) {
    const current = ++generation.current;
    const validated = validateOfferLifetimeInput(raw);
    if (!validated.ok) {
      setState({ status: "error", error: validated.error });
      return;
    }
    setState({ status: "loading" });
    await Promise.resolve();
    if (current !== generation.current) return;
    try {
      const result = runOfferLifetime(validated.input);
      if (current !== generation.current) return;
      if (result.empty && result.rowErrors.length > 0) {
        setState({
          status: "error",
          error: {
            code: "malformed_data",
            message: result.rowErrors[0]?.message ?? "No usable offer events remained after validation.",
            fieldErrors: result.rowErrors
          }
        });
        return;
      }
      setState(result.empty ? { status: "empty", result } : { status: "success", result });
    } catch (error) {
      if (current === generation.current) setState({ status: "error", error: toToolError(error) });
    }
  }

  return { state, submit, reset };
}
