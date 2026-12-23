import { fail } from "./eventSchemaDrift.errors";
import { LEDGER_MAX, LEDGER_MIN, MAX_EVENTS_PER_WINDOW } from "./limits";
import type { LedgerWindowInput, WindowName } from "../types";

const LEDGER = /^(0|[1-9][0-9]*)$/;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function readLedger(value: unknown, path: string): string {
  if (typeof value === "number") {
    fail("invalid_input", `${path} must be a decimal string.`, [
      { path, message: "Ledger sequences stay strings so they are never parsed as floats." }
    ]);
  }
  if (typeof value !== "string" || !LEDGER.test(value)) {
    fail("invalid_input", `${path} must be a decimal ledger sequence.`, [
      { path, message: "Expected a decimal ledger sequence string." }
    ]);
  }
  const parsed = BigInt(value);
  if (parsed < LEDGER_MIN || parsed > LEDGER_MAX) {
    fail("invalid_input", `${path} is outside 1–4294967295.`, [
      { path, message: "Ledger sequences run from 1 to 4294967295." }
    ]);
  }
  return parsed.toString();
}

export function readWindow(raw: unknown, name: WindowName): LedgerWindowInput {
  if (!isRecord(raw)) {
    fail("malformed_data", `${name} must be an object with startLedger, endLedger, and events.`, [
      { path: name, message: "Expected a window object." }
    ]);
  }
  const startLedger = readLedger(raw.startLedger, `${name}.startLedger`);
  const endLedger = readLedger(raw.endLedger, `${name}.endLedger`);
  if (BigInt(startLedger) > BigInt(endLedger)) {
    fail("invalid_input", `${name}.endLedger must be greater than or equal to startLedger.`, [
      { path: `${name}.endLedger`, message: "Window bounds are inclusive and ordered." }
    ]);
  }
  if (!Array.isArray(raw.events)) {
    fail("malformed_data", `${name}.events must be an array.`, [
      { path: `${name}.events`, message: "Expected an events array." }
    ]);
  }
  if (raw.events.length > MAX_EVENTS_PER_WINDOW) {
    fail("too_large", `${name}.events exceeds ${MAX_EVENTS_PER_WINDOW} rows.`, [
      { path: `${name}.events`, message: `Each window accepts at most ${MAX_EVENTS_PER_WINDOW} events.` }
    ]);
  }
  return { startLedger, endLedger, events: raw.events };
}

export function ledgerInWindow(ledger: string, window: LedgerWindowInput): boolean {
  const value = BigInt(ledger);
  return value >= BigInt(window.startLedger) && value <= BigInt(window.endLedger);
}
