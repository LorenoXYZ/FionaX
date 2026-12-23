import { expect, it, vi } from "vitest";
import { evaluate } from "@/app/tools/rpc-batch-matcher/hooks/useRpcBatchMatcher";
import { normal } from "./fixtures/normal.fixture";
it("runs a pasted example and an adverse case with network access disabled", () => {
  const fetch = vi.fn(() => { throw new Error("network access disabled"); });
  vi.stubGlobal("fetch", fetch);
  try {
    const state = evaluate(normal);
    expect(state.status).toBe("success");
    const adverse = evaluate({ requests: '{"jsonrpc":"2.0","id":3,"method":"getHealth"}', responses: "" });
    expect(adverse.status).toBe("success");
    if (adverse.status === "success") expect(adverse.result.state).toBe("incomplete");
    expect(fetch).not.toHaveBeenCalled();
  } finally { vi.unstubAllGlobals(); }
});
