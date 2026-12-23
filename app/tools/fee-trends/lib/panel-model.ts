import { sampleJson } from "@/app/tools/fee-trends/lib/sample-catalog";
import type { FeeTrendsResult, FeeTrendsState } from "@/app/tools/fee-trends/types";

export interface PanelModel {
  input: string;
  intervalFrom: string;
  intervalTo: string;
  state: FeeTrendsState;
}

export function idlePanelModel(): PanelModel {
  return {
    input: "",
    intervalFrom: "",
    intervalTo: "",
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

export function replaceInterval(model: PanelModel, intervalFrom: string, intervalTo: string): PanelModel {
  return {
    ...model,
    intervalFrom,
    intervalTo,
    state: { status: "idle" }
  };
}

export function resetPanel(model: PanelModel): PanelModel {
  void model;
  return idlePanelModel();
}

export function withSuccess(model: PanelModel, result: FeeTrendsResult): PanelModel {
  return { ...model, state: { status: "success", result } };
}
