import { sampleJson } from "@/app/tools/token-event-ledger/lib/sample-catalog";
import type { TokenEventLedgerResult, TokenEventLedgerState } from "@/app/tools/token-event-ledger/types";

export interface PanelModel {
  input: string;
  account: string;
  state: TokenEventLedgerState;
}

export function idlePanelModel(): PanelModel {
  return {
    input: "",
    account: "",
    state: { status: "idle" }
  };
}

export function loadSample(model: PanelModel): PanelModel {
  return {
    ...model,
    input: sampleJson(),
    state: { status: "idle" }
  };
}

export function replaceInput(model: PanelModel, input: string): PanelModel {
  return {
    ...model,
    input,
    state: { status: "idle" }
  };
}

export function replaceAccount(model: PanelModel, account: string): PanelModel {
  return {
    ...model,
    account,
    state: { status: "idle" }
  };
}

export function resetPanel(model: PanelModel): PanelModel {
  void model;
  return idlePanelModel();
}

export function withSuccess(model: PanelModel, result: TokenEventLedgerResult): PanelModel {
  return { ...model, state: { status: "success", result } };
}
