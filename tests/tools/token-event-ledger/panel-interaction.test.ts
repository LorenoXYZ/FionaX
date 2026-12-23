import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { TokenEventLedgerEmptyState } from "@/app/tools/token-event-ledger/components/TokenEventLedgerEmptyState";
import { TokenEventLedgerForm } from "@/app/tools/token-event-ledger/components/TokenEventLedgerForm";
import { TokenEventLedgerResult } from "@/app/tools/token-event-ledger/components/TokenEventLedgerResult";
import { copy } from "@/app/tools/token-event-ledger/copy";
import { runTokenEventLedger } from "@/app/tools/token-event-ledger/lib/tokenEventLedger";
import {
  idlePanelModel,
  loadSample,
  replaceInput,
  resetPanel,
  withSuccess
} from "@/app/tools/token-event-ledger/lib/panel-model";
import { sampleJson } from "@/app/tools/token-event-ledger/lib/sample-catalog";
import { incompleteJson } from "./fixtures/incomplete.fixture";

describe("panel interaction", () => {
  it("loads the annotated sample into the form", () => {
    const loaded = loadSample(idlePanelModel());
    expect(loaded.input).toBe(sampleJson());
    const html = renderToStaticMarkup(
      createElement(TokenEventLedgerForm, {
        value: loaded.input,
        account: loaded.account,
        loading: false,
        onValueChange: () => undefined,
        onAccountChange: () => undefined,
        onSubmit: () => undefined,
        onLoadSample: () => undefined,
        onReset: () => undefined
      })
    );
    expect(html).toContain(copy.loadSample);
    expect(html).toContain("evt-c1-in-1");
  });

  it("replaces the sample with user input and drops the previous idle result", () => {
    const loaded = loadSample(idlePanelModel());
    const replaced = replaceInput(loaded, incompleteJson);
    expect(replaced.input).toBe(incompleteJson);
    expect(replaced.state.status).toBe("idle");
  });

  it("reset does not retain old results", () => {
    const result = runTokenEventLedger({ raw: sampleJson(), account: "" });
    const success = withSuccess(loadSample(idlePanelModel()), result);
    const reset = resetPanel(success);
    expect(reset.input).toBe("");
    expect(reset.state.status).toBe("idle");
    const html = renderToStaticMarkup(createElement(TokenEventLedgerEmptyState));
    expect(html).toContain(copy.empty);
    expect(html).not.toContain(copy.summaryHeading);
    expect(html).not.toContain(copy.movementsHeading);
  });

  it("renders success markup for the annotated sample", () => {
    const result = runTokenEventLedger({ raw: sampleJson(), account: "" });
    const html = renderToStaticMarkup(createElement(TokenEventLedgerResult, { result }));
    expect(html).toContain(copy.summaryHeading);
    expect(html).toContain("+60 raw units");
    expect(html).toContain("+5 raw units");
    expect(html).toContain(copy.eventsHeading);
    expect(html).toContain(copy.movementsHeading);
  });
});
