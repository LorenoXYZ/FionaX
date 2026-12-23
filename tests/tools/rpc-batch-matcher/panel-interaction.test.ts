import { expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { createElement } from "react";
import { RpcBatchMatcherPanel } from "@/app/tools/rpc-batch-matcher/components/RpcBatchMatcherPanel";
it("offers sample, replacement fields, match, and reset in the panel", () => {
  const html = renderToStaticMarkup(createElement(RpcBatchMatcherPanel));
  for (const label of ["Load annotated sample", "Reset", "Request log", "Response log", "Match responses"]) expect(html).toContain(label);
});
