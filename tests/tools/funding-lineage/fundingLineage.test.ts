import { describe, expect, it } from "vitest";
import { runFundingLineage } from "@/app/tools/funding-lineage/lib/fundingLineage";
import { validateFundingLineageInput } from "@/app/tools/funding-lineage/schema";
import { boundaryDocument } from "./fixtures/boundary.fixture";
import { keys } from "./fixtures/keys.fixture";

describe("runFundingLineage", () => {
  it("traces a boundary paste with exact balances and a later recreation", () => {
    const result = runFundingLineage(
      validateFundingLineageInput({
        raw: JSON.stringify(boundaryDocument),
        account: keys.accountB,
        network: "testnet"
      })
    );
    expect(result.earliestPath?.steps[0].startingBalanceStroops).toBe("9223372036854775807");
    expect(result.recreationPaths).toHaveLength(1);
    expect(result.status).toBe("complete");
  });
});
