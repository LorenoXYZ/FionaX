import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import { FixtureRedactionResult } from "@/app/tools/fixture-redaction/components/FixtureRedactionResult";
it("labels summary and exposes native keyboard-operable details and buttons", () => {
  const markup = renderToStaticMarkup(createElement(FixtureRedactionResult, { result: { output: '{"memo":"[MEMO REDACTED]"}', count: 1, findings: [{ kind: "memo", path: "/memo", replacement: "[MEMO REDACTED]" }] }, paths: [], onLocate: () => {} }));
  expect(markup).toContain("<summary"); expect(markup).toContain("Path-level redaction report");
  expect(markup).toContain("Find Memo at /memo in source JSON");
  expect(markup).toContain("Download transformed JSON");
});
