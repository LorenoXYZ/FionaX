"use client";

import { useRef, useState } from "react";
import { toToolError } from "@/app/tools/token-event-ledger/lib/tokenEventLedger.errors";
import { runTokenEventLedger } from "@/app/tools/token-event-ledger/lib/tokenEventLedger";
import type { TokenEventLedgerState } from "@/app/tools/token-event-ledger/types";

export function useTokenEventLedger() {
  const [state, setState] = useState<TokenEventLedgerState>({ status: "idle" });
  const generation = useRef(0);

  async function submit(raw: string, account: string) {
    const current = ++generation.current;
    setState({ status: "loading" });
    await new Promise<void>((resolve) => {
      setTimeout(resolve, 0);
    });
    if (current !== generation.current) return;
    try {
      const result = runTokenEventLedger({ raw, account });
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
