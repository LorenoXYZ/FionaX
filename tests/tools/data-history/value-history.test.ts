import { describe, expect, it } from "vitest";
import { runDataHistory } from "@/app/tools/data-history/lib/dataHistory";
import { SAMPLE_EXPECTED } from "@/app/tools/data-history/lib/sample";
import { boundaryDocument, emptyRecordsDocument } from "./fixtures/boundary.fixture";
import { gappedOrderDocument, incompleteDocument } from "./fixtures/incomplete.fixture";
import { malformedBase64Document, malformedNameDocument } from "./fixtures/malformed.fixture";
import { normalDocument } from "./fixtures/normal.fixture";

describe("value history", () => {
  it("replays the annotated sample with previous and new bytes", () => {
    const result = runDataHistory(normalDocument);
    expect(result.outcome).toBe("reconstructed");
    expect(result.steps).toHaveLength(SAMPLE_EXPECTED.stepCount);
    expect(result.exclusions).toHaveLength(SAMPLE_EXPECTED.exclusionCount);
    expect(result.steps[0].previous.kind === "bytes" && result.steps[0].previous.hex).toBe(SAMPLE_EXPECTED.firstPreviousHex);
    expect(result.steps[0].next.kind === "bytes" && result.steps[0].next.hex).toBe(SAMPLE_EXPECTED.firstNextHex);
    expect(result.steps[1].repeated).toBe(true);
    expect(result.steps[2].next.kind).toBe("deleted");
    expect(result.steps[3].previous.kind).toBe("absent");
    expect(result.steps[4].sameTransactionAsPrevious).toBe(true);
    expect(result.finalValue.kind === "bytes" && result.finalValue.hex).toBe(SAMPLE_EXPECTED.finalHex);
  });

  it("keeps a zero-byte snapshot distinct from deletion at the boundary", () => {
    const result = runDataHistory(boundaryDocument);
    expect(result.snapshot.kind === "bytes" && result.snapshot.byteLength).toBe(0);
    expect(result.steps[0].previous.kind === "bytes" && result.steps[0].previous.byteLength).toBe(0);
    expect(result.steps[1].next.kind === "bytes" && result.steps[1].next.byteLength).toBe(0);
    expect(result.outcome).toBe("reconstructed");
  });

  it("returns an empty result when no matching writes exist", () => {
    const result = runDataHistory(emptyRecordsDocument);
    expect(result.outcome).toBe("empty");
    expect(result.steps).toHaveLength(0);
    expect(result.network).toBe("mainnet");
  });

  it("rejects malformed names and base64 values", () => {
    expect(() => runDataHistory(malformedNameDocument)).toThrow();
    expect(() => runDataHistory(malformedBase64Document)).toThrow();
  });

  it("marks incomplete evidence, absent removal and unordered history", () => {
    const incomplete = runDataHistory(incompleteDocument);
    expect(incomplete.outcome).toBe("incomplete");
    expect(incomplete.gaps.some((gap) => gap.message.includes("transaction_successful"))).toBe(true);
    expect(incomplete.steps[0].absentRemoval).toBe(true);

    const gapped = runDataHistory(gappedOrderDocument);
    expect(gapped.outcome).toBe("incomplete");
    expect(gapped.steps.map((step) => step.pagingToken)).toEqual(["21", "22"]);
  });
});
