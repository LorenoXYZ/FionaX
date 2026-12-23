import { describe, expect, it } from "vitest";
import { buildCreationGraph, creationsOf, fundedBy } from "@/app/tools/funding-lineage/lib/creation-graph";
import { parseCreateAccountRecords } from "@/app/tools/funding-lineage/lib/parse-records";
import { parseStartingBalance } from "@/app/tools/funding-lineage/lib/stroops";
import { boundaryOperations } from "./fixtures/boundary.fixture";
import { incompleteOperations } from "./fixtures/incomplete.fixture";
import { normalDocument } from "./fixtures/normal.fixture";
import { hashes, keys } from "./fixtures/keys.fixture";

describe("creation graph", () => {
  it("builds directed edges from successful records and keeps transaction references", () => {
    const parsed = parseCreateAccountRecords(normalDocument.operations, "testnet");
    const graph = buildCreationGraph(parsed.records, parsed.exclusions, "testnet");

    expect(graph.network).toBe("testnet");
    expect(graph.edges).toHaveLength(5);
    expect(graph.exclusions).toHaveLength(1);
    expect(graph.edges[1]).toMatchObject({
      from: keys.funderA,
      to: keys.accountB,
      record: { transactionHash: hashes.b, row: 2, startingBalanceStroops: "100000000" }
    });
    expect(creationsOf(graph, keys.accountB)).toHaveLength(2);
    expect(fundedBy(graph, keys.funderA).map((record) => record.account)).toEqual([keys.accountB, keys.accountC]);
  });

  it("preserves exact stroops at the documented boundaries", () => {
    expect(parseStartingBalance("0.0000001", 1)).toBe(1n);
    expect(parseStartingBalance("922337203685.4775807", 1)).toBe(9223372036854775807n);
    const parsed = parseCreateAccountRecords(boundaryOperations, "testnet");
    const graph = buildCreationGraph(parsed.records, parsed.exclusions, "testnet");
    expect(graph.records[0].startingBalanceStroops).toBe("1");
    expect(graph.records[1].startingBalanceStroops).toBe("9223372036854775807");
  });

  it("excludes unsuccessful and incomplete rows instead of graphing them", () => {
    const parsed = parseCreateAccountRecords(incompleteOperations, "testnet");
    const graph = buildCreationGraph(parsed.records, parsed.exclusions, "testnet");
    expect(graph.records).toHaveLength(2);
    expect(graph.exclusions[0].row).toBe(3);
    expect(graph.exclusions[0].reason).toMatch(/incomplete evidence/);
  });

  it("keeps network identity on every retained record", () => {
    const parsed = parseCreateAccountRecords(normalDocument.operations, "mainnet");
    const graph = buildCreationGraph(parsed.records, parsed.exclusions, "mainnet");
    expect(graph.records.every((record) => record.network === "mainnet")).toBe(true);
  });
});
