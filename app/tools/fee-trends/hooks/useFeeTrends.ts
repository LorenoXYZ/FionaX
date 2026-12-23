"use client";

import { useRef, useState } from "react";
import { toToolError } from "@/app/tools/fee-trends/lib/feeTrends.errors";
import { runFeeTrends } from "@/app/tools/fee-trends/lib/feeTrends";
import type { FeeTrendsState } from "@/app/tools/fee-trends/types";

export function useFeeTrends() {
  const [state, setState] = useState<FeeTrendsState>({ status: "idle" });
  const generation = useRef(0);

  async function submit(raw: string, intervalFrom: string, intervalTo: string) {
    const current = ++generation.current;
    setState({ status: "loading" });
    await new Promise<void>((resolve) => {
      setTimeout(resolve, 0);
    });
    if (current !== generation.current) return;
    try {
      const result = runFeeTrends({ raw, intervalFrom, intervalTo });
      if (current === generation.current) setState({ status: "success", result });
    } catch (error) {
      if (current === generation.current) setState({ status: "error", error: toToolError(error) });
    }
  }

  function reset() {
    generation.current += 1;
    setState({ status: "idle" });
  }

  return { state, submit, reset };
}
