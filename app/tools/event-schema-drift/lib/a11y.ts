import { copy } from "../copy";

export const a11y = {
  summaryRegion: copy.summaryTitle,
  detailRegion: copy.detailTitle,
  diffRegion: copy.diffTitle,
  inputId: "event-schema-drift-input",
  helpId: "event-schema-drift-help",
  summaryId: "event-schema-drift-summary",
  detailId: "event-schema-drift-detail",
  diffId: "event-schema-drift-diff",
  keyboardHint: copy.keyboardHint
};

export function sourceAnchor(path: string): string {
  return `event-row-${path.replace(/[^a-zA-Z0-9_-]/g, "-")}`;
}
