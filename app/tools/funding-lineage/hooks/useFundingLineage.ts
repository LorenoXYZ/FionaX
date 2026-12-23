"use client";

import { useRef, useState } from "react";
import { createFundingLineageSession, type FundingLineageState } from "../lib/session";
import type { FormValues } from "../schema";

export function useFundingLineage() {
  const session = useRef(createFundingLineageSession());
  const [state, setState] = useState<FundingLineageState>({ status: "idle" });

  function reset() {
    session.current.reset();
    setState({ status: "idle" });
  }

  async function submit(values: FormValues) {
    const token = session.current.beginSubmit();
    setState({ status: "loading" });
    await new Promise<void>((resolve) => setTimeout(resolve, 0));
    const next = session.current.finishSubmit(token, values);
    setState(next);
  }

  return { state, submit, reset };
}
