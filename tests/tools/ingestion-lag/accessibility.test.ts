import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import { IngestionLagPanel } from "@/app/tools/ingestion-lag/components/IngestionLagPanel";
import { IngestionLagResult } from "@/app/tools/ingestion-lag/components/IngestionLagResult";
import { validateIngestionLagInput } from "@/app/tools/ingestion-lag/schema";
import { runIngestionLag } from "@/app/tools/ingestion-lag/lib/ingestionLag";
import { sampleInput } from "@/app/tools/ingestion-lag/lib/sample";

it("labels inputs and uses keyboard-operable native controls and source anchors", () => {
  const panel = renderToStaticMarkup(createElement(IngestionLagPanel));
  expect(panel).toContain('for="ingestion-json"');
  expect(panel).toContain('id="ingestion-json"');
  expect(panel).toContain('for="ingestion-file"');
  expect(panel).toContain('aria-describedby="ingestion-help"');
  expect(panel).toContain('type="button"');
  const parsed = validateIngestionLagInput(sampleInput);
  if (!parsed.ok) throw new Error(parsed.error.message);
  const result = renderToStaticMarkup(createElement(IngestionLagResult, { result: runIngestionLag(parsed.input) }));
  expect(result).toContain("<summary");
  expect(result).toContain('href="#horizon-1"');
  expect(result).toContain('id="horizon-1"');
  expect(result).toContain('href="#tip-1"');
  expect(result).toContain('id="tip-1"');
  expect(result).toContain('aria-label="Paired lag details"');
});
