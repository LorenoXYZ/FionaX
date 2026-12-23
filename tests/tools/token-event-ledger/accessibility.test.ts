import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { TokenEventLedgerEmptyState } from "@/app/tools/token-event-ledger/components/TokenEventLedgerEmptyState";
import { TokenEventLedgerForm } from "@/app/tools/token-event-ledger/components/TokenEventLedgerForm";
import { TokenEventLedgerPanel } from "@/app/tools/token-event-ledger/components/TokenEventLedgerPanel";
import { TokenEventLedgerResult } from "@/app/tools/token-event-ledger/components/TokenEventLedgerResult";
import { copy } from "@/app/tools/token-event-ledger/copy";
import { runTokenEventLedger } from "@/app/tools/token-event-ledger/lib/tokenEventLedger";
import { normalJson } from "./fixtures/normal.fixture";

describe("token event ledger accessibility", () => {
  it("exposes labeled controls and keyboard guidance on the idle panel", () => {
    const html = renderToStaticMarkup(createElement(TokenEventLedgerPanel));
    expect(html).toContain('for="token-event-ledger-json"');
    expect(html).toContain('id="token-event-ledger-json"');
    expect(html).toContain('for="token-event-ledger-account"');
    expect(html).toContain('id="token-event-ledger-account"');
    expect(html).toContain(copy.keyboardHelp);
    expect(html).toContain(copy.skipToResults);
    expect(html).toContain("<summary");
  });

  it("marks invalid input for assistive tech", () => {
    const html = renderToStaticMarkup(
      createElement(TokenEventLedgerForm, {
        value: "{",
        account: "",
        loading: false,
        error: copy.errors.malformed_data,
        onValueChange: () => undefined,
        onAccountChange: () => undefined,
        onSubmit: () => undefined,
        onLoadSample: () => undefined,
        onReset: () => undefined
      })
    );
    expect(html).toContain('aria-invalid="true"');
    expect(html).toContain(copy.errors.malformed_data);
  });

  it("makes summary and detail views keyboard reachable", () => {
    const result = runTokenEventLedger({ raw: normalJson, account: "" });
    const html = renderToStaticMarkup(createElement(TokenEventLedgerResult, { result }));
    expect(html).toContain(`id="token-event-ledger-summary-heading"`);
    expect(html).toContain(copy.detailHeading);
    expect(html).toContain("<details");
    expect(html).toContain("<table");
    expect(html).toContain("<caption");
    expect(html).toContain('tabindex="0"');
    expect(html).toContain(copy.eventsScrollLabel);
    expect(html).toContain('href="#token-event-0"');
  });

  it("keeps empty-state documentation available without pointer-only widgets", () => {
    const html = renderToStaticMarkup(createElement(TokenEventLedgerEmptyState));
    expect(html).toContain("<details");
    expect(html).toContain("<summary");
    expect(html).toContain(copy.unitsNote);
  });
});
