import { describe, expect, it } from "vitest";
import { DriftFailure } from "@/app/tools/event-schema-drift/lib/eventSchemaDrift.errors";
import { runEventSchemaDrift } from "@/app/tools/event-schema-drift/lib/eventSchemaDrift";
import { edgeWindowDocument, wideIntegerDocument } from "./fixtures/boundary.fixture";
import { emptyBothWindows, excludedOnly, missingBaselineEvents } from "./fixtures/incomplete.fixture";
import { jsonNumberAmount, ledgerOutsideWindow } from "./fixtures/malformed.fixture";
import { normalJson } from "./fixtures/normal.fixture";

describe("runEventSchemaDrift", () => {
  it("compares the sample without contacting a network", () => {
    const result = runEventSchemaDrift(normalJson());
    expect(result.network).toBe("testnet");
    expect(result.summary.driftedFamilies).toBe(1);
    expect(result.events.every((event) => event.signature.includes("|"))).toBe(true);
  });

  it("accepts inclusive ledger edges and exact wide integers", () => {
    const edges = runEventSchemaDrift(JSON.stringify(edgeWindowDocument));
    expect(edges.outcome).toBe("stable");
    expect(edges.network).toBe("futurenet");
    const wide = runEventSchemaDrift(JSON.stringify(wideIntegerDocument));
    expect(wide.outcome).toBe("stable");
    expect(wide.events[0]?.dataSignature).toBe("i128");
  });

  it("distinguishes an empty result from incomplete evidence", () => {
    expect(runEventSchemaDrift(JSON.stringify(emptyBothWindows)).outcome).toBe("empty");
    expect(runEventSchemaDrift(JSON.stringify(excludedOnly)).outcome).toBe("empty");
    expect(runEventSchemaDrift(JSON.stringify(missingBaselineEvents)).outcome).toBe("incomplete");
  });

  it("points ledger and integer mistakes at the row or field", () => {
    try {
      runEventSchemaDrift(JSON.stringify(ledgerOutsideWindow));
      throw new Error("expected failure");
    } catch (error) {
      expect(error).toBeInstanceOf(DriftFailure);
      expect((error as DriftFailure).issues[0]?.path).toBe("baseline.events[0].ledger");
    }
    try {
      runEventSchemaDrift(JSON.stringify(jsonNumberAmount()));
      throw new Error("expected failure");
    } catch (error) {
      expect((error as DriftFailure).issues[0]?.path).toBe("baseline.events[0].data.value");
    }
  });
});
