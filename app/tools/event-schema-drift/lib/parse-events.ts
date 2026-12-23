import { StrKey } from "@stellar/stellar-sdk";
import { deriveEventShape, describeExclusion, isEventRecord, readTopicsAndData } from "./event-shapes";
import { fail } from "./eventSchemaDrift.errors";
import { ledgerInWindow, readLedger } from "./ledger-window";
import { MAX_EVENT_ID_LENGTH, MAX_TOTAL_EVENTS } from "./limits";
import type { DriftInput, ExcludedEvent, LedgerWindowInput, NormalizedEvent, WindowName } from "../types";

function readEventId(value: unknown, path: string, fallback: string): string {
  if (value === undefined || value === null || value === "") return fallback;
  if (typeof value !== "string" || value.length > MAX_EVENT_ID_LENGTH) {
    fail("invalid_input", `${path} must be a short event id string.`, [
      { path, message: `Event ids are strings up to ${MAX_EVENT_ID_LENGTH} characters.` }
    ]);
  }
  return value;
}

function parseWindowEvents(
  window: LedgerWindowInput,
  name: WindowName
): { events: NormalizedEvent[]; exclusions: ExcludedEvent[] } {
  const events: NormalizedEvent[] = [];
  const exclusions: ExcludedEvent[] = [];
  window.events.forEach((raw, index) => {
    const path = `${name}.events[${index}]`;
    if (!isEventRecord(raw)) {
      fail("malformed_data", `${path} must be an object.`, [{ path, message: "Each event row is an object." }]);
    }
    if (raw.type !== undefined && raw.type !== "contract") {
      if (raw.type === "system" || raw.type === "diagnostic") {
        exclusions.push(describeExclusion(path, name, `${raw.type} events are outside contract schema comparison.`));
        return;
      }
      fail("unsupported_variant", `${path}.type is not a supported event kind.`, [
        { path: `${path}.type`, message: "Supported event types are contract, system, and diagnostic." }
      ]);
    }
    if (typeof raw.contractId !== "string" || !StrKey.isValidContract(raw.contractId)) {
      fail("invalid_input", `${path}.contractId must be a C… contract address.`, [
        { path: `${path}.contractId`, message: "Expected a valid contract address." }
      ]);
    }
    const ledger = readLedger(raw.ledger, `${path}.ledger`);
    if (!ledgerInWindow(ledger, window)) {
      fail("invalid_input", `${path}.ledger sits outside the ${name} window.`, [
        { path: `${path}.ledger`, message: `Ledger ${ledger} is outside ${window.startLedger}–${window.endLedger}.` }
      ]);
    }
    const id = readEventId(raw.id, `${path}.id`, `${name}-${index + 1}`);
    const payload = readTopicsAndData(raw, path);
    events.push(
      deriveEventShape({
        path,
        window: name,
        row: index,
        id,
        ledger,
        contractId: raw.contractId,
        topics: payload.topics,
        data: payload.data
      })
    );
  });
  return { events, exclusions };
}

export function parseDecodedEvents(input: DriftInput): {
  events: NormalizedEvent[];
  exclusions: ExcludedEvent[];
} {
  const baseline = parseWindowEvents(input.baseline, "baseline");
  const comparison = parseWindowEvents(input.comparison, "comparison");
  const events = [...baseline.events, ...comparison.events];
  if (events.length + baseline.exclusions.length + comparison.exclusions.length > MAX_TOTAL_EVENTS) {
    fail("too_large", `The paste exceeds ${MAX_TOTAL_EVENTS} event rows.`, [
      { path: "$", message: `At most ${MAX_TOTAL_EVENTS} event rows are accepted.` }
    ]);
  }
  return {
    events,
    exclusions: [...baseline.exclusions, ...comparison.exclusions]
  };
}
