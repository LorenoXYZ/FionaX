import { describe, expect, it } from "vitest";
import { runFundingLineage } from "@/app/tools/funding-lineage/lib/fundingLineage";
import { validateFundingLineageInput } from "@/app/tools/funding-lineage/schema";
import { incompleteDocument } from "./fixtures/incomplete.fixture";
import { normalExpected, normalPaste } from "./fixtures/normal.fixture";
import { creation, hashes, keys } from "./fixtures/keys.fixture";

function runDocument(document: unknown, account: string) {
  const input = validateFundingLineageInput({
    raw: JSON.stringify(document),
    account,
    network: "testnet"
  });
  return runFundingLineage(input);
}

describe("funding paths", () => {
  it("shows the earliest sample path and keeps later recreation separate", () => {
    const result = runDocument(JSON.parse(normalPaste.raw), normalPaste.account);
    expect(result.status).toBe("complete");
    expect(result.earliestPath?.steps.map((step) => step.account)).toEqual(normalExpected.earliestAccounts);
    expect(result.earliestPath?.steps.map((step) => step.funder)).toEqual(normalExpected.earliestFunders);
    expect(result.recreationPaths).toHaveLength(1);
    expect(result.recreationPaths[0].steps[0].funder).toBe(normalExpected.recreationFunder);
    expect(result.sharedFunders[0]).toMatchObject({
      funder: normalExpected.sharedFunder,
      accounts: expect.arrayContaining(normalExpected.sharedAccounts)
    });
    expect(result.notes.join(" ")).toMatch(/not evidence of a common owner/);
  });

  it("does not treat two accounts with the same funder as one owner", () => {
    const document = JSON.parse(normalPaste.raw) as { account?: string };
    delete document.account;
    const result = runDocument(document, keys.accountC);
    expect(result.earliestPath?.steps[0].funder).toBe(keys.funderA);
    expect(result.sharedFunders.some((finding) => finding.accounts.includes(keys.accountB) && finding.accounts.includes(keys.accountC))).toBe(true);
    expect(JSON.stringify(result)).not.toMatch(/same owner|common owner of/i);
  });

  it("flags a missing ancestor as incomplete evidence", () => {
    const result = runDocument(incompleteDocument, keys.accountB);
    expect(result.status).toBe("incomplete");
    expect(result.earliestPath?.flags).toContain("missing_ancestor");
    expect(result.earliestPath?.missingAncestor).toBe(keys.funderA);
  });

  it("returns an empty result when the selected account has no successful creation", () => {
    const result = runDocument(
      {
        network: "testnet",
        operations: [
          creation({
            id: "5001",
            hash: hashes.a,
            createdAt: "2024-05-01T00:00:00Z",
            funder: keys.root,
            account: keys.funderA
          })
        ]
      },
      keys.accountB
    );
    expect(result.status).toBe("empty");
    expect(result.earliestPath).toBeNull();
  });

  it("flags a cycle when a recreated address funds its own ancestor", () => {
    const result = runDocument(
      {
        network: "testnet",
        roots: [keys.root],
        operations: [
          creation({
            id: "6001",
            hash: hashes.a,
            createdAt: "2024-06-01T00:00:00Z",
            funder: keys.root,
            account: keys.accountB
          }),
          creation({
            id: "6002",
            hash: hashes.b,
            createdAt: "2024-06-02T00:00:00Z",
            funder: keys.accountB,
            account: keys.accountC
          }),
          creation({
            id: "6003",
            hash: hashes.c,
            createdAt: "2024-06-03T00:00:00Z",
            funder: keys.accountC,
            account: keys.accountB
          })
        ]
      },
      keys.accountB
    );
    expect(result.recreationPaths[0].flags).toContain("cycle");
    expect(result.status).toBe("incomplete");
  });
});
