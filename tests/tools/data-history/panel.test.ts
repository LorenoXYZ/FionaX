import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { DataHistoryPanel } from "@/app/tools/data-history/components/DataHistoryPanel";
import { DataHistoryForm } from "@/app/tools/data-history/components/DataHistoryForm";
import { DataHistoryResult } from "@/app/tools/data-history/components/DataHistoryResult";
import { runDataHistory } from "@/app/tools/data-history/lib/dataHistory";
import { SAMPLE_JSON } from "@/app/tools/data-history/lib/sample";
import type { DataHistoryState } from "@/app/tools/data-history/types";
import { malformedJson } from "./fixtures/malformed.fixture";
import { normalDocument } from "./fixtures/normal.fixture";

const mock = vi.hoisted(() => ({ state: { status: "idle" } as DataHistoryState }));
vi.mock("@/app/tools/data-history/hooks/useDataHistory", () => ({
  useDataHistory: () => ({ state: mock.state, submit: vi.fn(), reset: vi.fn() })
}));

describe("panel interaction", () => {
  it("offers load, replace and reset controls", () => {
    const html = renderToStaticMarkup(createElement(DataHistoryForm, { onSubmit: () => {}, onReset: () => {}, loading: false, invalid: false }));
    expect(html).toContain("Load sample");
    expect(html).toContain("Replay history");
    expect(html).toContain("Reset");
    expect(SAMPLE_JSON).toContain("config");
    expect(malformedJson.startsWith("{")).toBe(true);
  });

  it("shows idle guidance, then a replayed sample result", () => {
    mock.state = { status: "idle" };
    expect(renderToStaticMarkup(createElement(DataHistoryPanel))).toContain("Annotated sample");
    mock.state = { status: "success", result: runDataHistory(normalDocument) };
    const html = renderToStaticMarkup(createElement(DataHistoryPanel));
    expect(html).toContain("Value history");
    expect(html).toContain("Normalized writes");
    expect(html).toContain("Source row 1");
  });

  it("renders previous and new bytes on each sample step", () => {
    const html = renderToStaticMarkup(createElement(DataHistoryResult, { result: runDataHistory(normalDocument) }));
    expect(html).toContain("Previous:");
    expect(html).toContain("New:");
    expect(html).toContain("Repeated write");
    expect(html).toContain("Same transaction");
  });
});
