import { copy } from "@/app/tools/token-event-ledger/copy";
import type { ExclusionReason, ExcludedEvent } from "@/app/tools/token-event-ledger/types";

function fill(template: string, values: Record<string, string>): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => values[key] ?? "");
}

export function describeExclusion(args: {
  sourceIndex: number;
  eventId: string | null;
  contract: string | null;
  reason: ExclusionReason;
  kind?: string;
  path: string;
}): ExcludedEvent {
  const id = args.eventId ?? copy.missingValue;
  const path = args.path;
  const kind = args.kind ?? copy.missingValue;
  let detail = "";
  if (args.reason === "duplicate_event") {
    detail = fill(copy.exclusionDuplicate, { id, path });
  } else if (args.reason === "self_transfer") {
    detail = fill(copy.exclusionSelfTransfer, { id, path });
  } else if (args.reason === "unrelated") {
    detail = fill(copy.exclusionUnrelated, { id, path });
  } else if (args.reason === "non_transfer") {
    detail = fill(copy.exclusionNonTransfer, { path, kind });
  } else if (args.reason === "system_or_diagnostic") {
    detail = fill(copy.exclusionSystem, { path, kind });
  } else {
    detail = fill(copy.exclusionUnsuccessful, { id, path });
  }
  return {
    sourceIndex: args.sourceIndex,
    eventId: args.eventId,
    contract: args.contract,
    reason: args.reason,
    detail,
    anchorId: `token-exclusion-${args.sourceIndex}`
  };
}
