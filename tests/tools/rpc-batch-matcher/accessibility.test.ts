import { expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { createElement } from "react";
import { RpcBatchMatcherForm } from "@/app/tools/rpc-batch-matcher/components/RpcBatchMatcherForm";
import { RpcBatchMatcherResult } from "@/app/tools/rpc-batch-matcher/components/RpcBatchMatcherResult";
import { evaluate } from "@/app/tools/rpc-batch-matcher/hooks/useRpcBatchMatcher";
import { normal } from "./fixtures/normal.fixture";
it("labels inputs and exposes status, headings, table headers and source rows", () => {
  const form = renderToStaticMarkup(createElement(RpcBatchMatcherForm, { onSubmit: () => {}, onChange: () => {} }));
  expect(form).toContain('for="rpc-requests"'); expect(form).toContain('for="rpc-responses"');
  const state = evaluate(normal); if (state.status !== "success") throw new Error("fixture failed");
  const result = renderToStaticMarkup(createElement(RpcBatchMatcherResult, { result: state.result }));
  expect(result).toContain('role="status"'); expect(result).toContain('scope="col"'); expect(result).toContain('scope="row"'); expect(result).toContain("Responses item 2");
  expect(result).toContain('href="#rpc-requests"'); expect(result).toContain('href="#rpc-responses"');
});
it("renders imported method names as inert text", () => {
  const state = evaluate({ requests: '{"jsonrpc":"2.0","id":1,"method":"<script>alert(1)</script>"}', responses: '{"jsonrpc":"2.0","id":1,"result":true}' });
  if (state.status !== "success") throw new Error("fixture failed");
  const html = renderToStaticMarkup(createElement(RpcBatchMatcherResult, { result: state.result }));
  expect(html).not.toContain("<script>"); expect(html).toContain("&lt;script&gt;");
});
