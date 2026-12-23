import { describe, expect, it } from "vitest";
import { DriftFailure } from "@/app/tools/event-schema-drift/lib/eventSchemaDrift.errors";
import { validateDriftInput } from "@/app/tools/event-schema-drift/schema";
import { oversizedPaste, tooManyEventsDocument } from "./fixtures/boundary.fixture";
import {
  floatLedger,
  invertedWindow,
  missingWindows,
  notJson,
  secretPaste
} from "./fixtures/malformed.fixture";
import { normalJson } from "./fixtures/normal.fixture";

describe("validateDriftInput", () => {
  it("accepts the normal sample", () => {
    const input = validateDriftInput(normalJson());
    expect(input.network).toBe("testnet");
    expect(input.baseline.events).toHaveLength(3);
  });

  it("rejects secrets before any other check and does not echo them", () => {
    const secret = secretPaste();
    expect(() => validateDriftInput(secret)).toThrow(DriftFailure);
    try {
      validateDriftInput(`${secret} ${oversizedPaste()}`);
    } catch (error) {
      expect(error).toBeInstanceOf(DriftFailure);
      expect((error as DriftFailure).code).toBe("secret_rejected");
      expect(JSON.stringify(error)).not.toContain(secret);
      expect((error as DriftFailure).message).not.toContain(secret);
    }
  });

  it("bounds processing before parsing", () => {
    expect(() => validateDriftInput(oversizedPaste())).toThrow(DriftFailure);
    try {
      validateDriftInput(oversizedPaste());
    } catch (error) {
      expect((error as DriftFailure).code).toBe("too_large");
    }
  });

  it("rejects empty, broken, and incomplete objects with field paths", () => {
    expect(() => validateDriftInput("  ")).toThrow(DriftFailure);
    expect(() => validateDriftInput(notJson)).toThrow(DriftFailure);
    try {
      validateDriftInput(JSON.stringify(missingWindows));
    } catch (error) {
      expect((error as DriftFailure).issues[0]?.path).toBe("baseline");
    }
  });

  it("rejects float ledgers, inverted windows, and oversized event lists", () => {
    expect(() => validateDriftInput(JSON.stringify(floatLedger))).toThrow(DriftFailure);
    try {
      validateDriftInput(JSON.stringify(invertedWindow));
    } catch (error) {
      expect((error as DriftFailure).issues[0]?.path).toBe("baseline.endLedger");
    }
    expect(() => validateDriftInput(JSON.stringify(tooManyEventsDocument()))).toThrow(DriftFailure);
  });
});
