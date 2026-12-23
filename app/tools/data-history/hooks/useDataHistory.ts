"use client";

import { useRef, useState } from "react";
import { idleHistoryState, submitHistoryInput } from "@/app/tools/data-history/lib/history-session";
import type { DataHistoryState } from "@/app/tools/data-history/types";

export function useDataHistory() {
  const [state, setState] = useState<DataHistoryState>(idleHistoryState());
  const generation = useRef(0);

  function reset() {
    generation.current += 1;
    setState(idleHistoryState());
  }

  function submit(raw: string) {
    const current = ++generation.current;
    setState({ status: "loading" });
    queueMicrotask(() => {
      if (current !== generation.current) return;
      setState(submitHistoryInput(raw));
    });
  }

  return { state, submit, reset };
}
