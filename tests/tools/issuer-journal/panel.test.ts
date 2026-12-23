import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { IssuerJournalPanel } from "@/app/tools/issuer-journal/components/IssuerJournalPanel";
import { IssuerJournalForm } from "@/app/tools/issuer-journal/components/IssuerJournalForm";
import { runIssuerJournal } from "@/app/tools/issuer-journal/lib/issuerJournal";
import { validateIssuerJournalInput } from "@/app/tools/issuer-journal/schema";
import { sampleJson } from "@/app/tools/issuer-journal/lib/sample-journal";
import type { IssuerJournalState } from "@/app/tools/issuer-journal/types";
import { issuer, payment } from "@/tests/tools/issuer-journal/fixtures/normal.fixture";

const mock = vi.hoisted(() => ({ state: { status: "idle" } as IssuerJournalState, submit: vi.fn(), reset: vi.fn() }));
vi.mock("@/app/tools/issuer-journal/hooks/useIssuerJournal", () => ({
  useIssuerJournal: () => mock
}));

describe("issuer journal panel interaction", () => {
  it("offers load sample, replaceable input and reset on the idle panel", () => {
    mock.state = { status: "idle" };
    const html = renderToStaticMarkup(createElement(IssuerJournalPanel));
    expect(html).toContain("Load annotated sample");
    expect(html).toContain("Reset");
    expect(html).toContain("Build journal");
    expect(html).toContain("issuer-journal-operations");
  });

  it("replaces previous sample output when a later result is rendered", () => {
    const sample = validateIssuerJournalInput(sampleJson());
    const replacement = validateIssuerJournalInput(JSON.stringify({ asset_code: "USD", asset_issuer: issuer, operations: [payment({ amount: "2.0000000" })] }));
    expect(sample.ok && replacement.ok).toBe(true);
    if (!sample.ok || !replacement.ok) return;
    mock.state = { status: "success", result: runIssuerJournal(sample.input) };
    expect(renderToStaticMarkup(createElement(IssuerJournalPanel))).toContain("90.0000000");
    mock.state = { status: "success", result: runIssuerJournal(replacement.input) };
    const replaced = renderToStaticMarkup(createElement(IssuerJournalPanel));
    expect(replaced).toContain("2.0000000");
    expect(replaced).not.toContain("90.0000000");
  });

  it("loads sample JSON into the form seed", () => {
    const html = renderToStaticMarkup(
      createElement(IssuerJournalForm, {
        initialJson: sampleJson(),
        onSubmit: () => {},
        onLoadSample: () => {},
        onReset: () => {},
        loading: false
      })
    );
    expect(html).toContain("100.0000000");
    expect(html).toContain("Annotated sample");
  });
});
