import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import { IngestionLagPanel } from "@/app/tools/ingestion-lag/components/IngestionLagPanel";
import { IngestionLagResult } from "@/app/tools/ingestion-lag/components/IngestionLagResult";
import { readLocalInput } from "@/app/tools/ingestion-lag/lib/file-input";
import { sampleInput } from "@/app/tools/ingestion-lag/lib/sample";
import { validateIngestionLagInput } from "@/app/tools/ingestion-lag/schema";
import { runIngestionLag } from "@/app/tools/ingestion-lag/lib/ingestionLag";
import { initialState, transition } from "@/app/tools/ingestion-lag/lib/state";

it("offers sample, local file, compare and reset controls, then presents the sample result", async () => {
  const initial = renderToStaticMarkup(createElement(IngestionLagPanel));
  expect(initial).toContain("Load sample");
  expect(initial).toContain('type="file"');
  expect(initial).toContain("Compare samples");
  expect(initial).toContain("Reset");
  const file = { size: sampleInput.length, text: async () => sampleInput } as File;
  const raw = await readLocalInput(file);
  const edited = transition(initialState, { type: "edit", raw });
  const parsed = validateIngestionLagInput(edited.raw);
  if (!parsed.ok) throw new Error(parsed.error.message);
  const state = transition(transition(edited, { type: "loading" }), { type: "success", result: runIngestionLag(parsed.input) });
  const rendered = renderToStaticMarkup(createElement(IngestionLagResult, { result: state.result! }));
  expect(rendered).toContain("4 paired samples; 0 unmatched; 1 breach episode.");
  expect(rendered).toContain("30 s");
  expect(transition(state, { type: "reset" })).toEqual(initialState);
});

it("reports an oversized file without reading it", async () => {
  let read = false;
  const file = { size: 128_001, text: async () => { read = true; return ""; } } as File;
  await expect(readLocalInput(file)).rejects.toThrow("File exceeds");
  expect(read).toBe(false);
});
