import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import { FixtureRedactionPanel } from "@/app/tools/fixture-redaction/components/FixtureRedactionPanel";
it("offers sample, reset, file and preview controls", () => {
  const markup = renderToStaticMarkup(createElement(FixtureRedactionPanel));
  expect(markup).toContain("Load sample"); expect(markup).toContain("Reset");
  expect(markup).toContain('type="file"'); expect(markup).toContain("Preview redactions");
});
