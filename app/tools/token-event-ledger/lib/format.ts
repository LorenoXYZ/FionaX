import { copy } from "@/app/tools/token-event-ledger/copy";
import type { TransferLayout } from "@/app/tools/token-event-ledger/types";

export function formatRawUnits(value: string | null): string {
  if (value === null || value === "") return copy.missingValue;
  return `${value} ${copy.rawUnitLabel}`;
}

export function formatSignedUnits(value: string | null): string {
  if (value === null || value === "") return copy.missingValue;
  return `${value} ${copy.rawUnitLabel}`;
}

export function formatDecimals(value: number | null): string {
  if (value === null) return copy.decimalsMissing;
  return String(value);
}

export function formatLayout(layout: TransferLayout): string {
  if (layout === "flat") return copy.layoutFlat;
  if (layout === "topics-i128") return copy.layoutTopicsI128;
  if (layout === "topics-map") return copy.layoutTopicsMap;
  return copy.layoutCap67;
}

export function formatDirection(direction: "in" | "out"): string {
  return direction === "in" ? copy.directionIn : copy.directionOut;
}

export function formatResultValue(value: string): string {
  return value.trim();
}
