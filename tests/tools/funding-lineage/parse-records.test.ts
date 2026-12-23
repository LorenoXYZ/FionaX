import { describe, expect, it } from "vitest";
import { parseCreateAccountRecords } from "@/app/tools/funding-lineage/lib/parse-records";
import { FundingLineageFailure } from "@/app/tools/funding-lineage/types";
import { malformedOperations } from "./fixtures/malformed.fixture";
import { creation, hashes, keys } from "./fixtures/keys.fixture";

describe("parseCreateAccountRecords", () => {
  it("collects row and field references for malformed records", () => {
    try {
      parseCreateAccountRecords(malformedOperations, "testnet");
      throw new Error("expected malformed rows to fail");
    } catch (error) {
      expect(error).toBeInstanceOf(FundingLineageFailure);
      const issues = (error as FundingLineageFailure).issues;
      expect(issues.some((issue) => issue.row === 1 && issue.field === "account")).toBe(true);
      expect(issues.some((issue) => issue.row === 2)).toBe(true);
    }
  });

  it("preserves an issued asset issuer when those fields are present", () => {
    const parsed = parseCreateAccountRecords(
      [
        {
          ...creation({
            id: "7001",
            hash: hashes.a,
            createdAt: "2024-07-01T00:00:00Z",
            funder: keys.root,
            account: keys.funderA
          }),
          asset_type: "credit_alphanum4",
          asset_code: "USD",
          asset_issuer: keys.extra
        }
      ],
      "testnet"
    );
    expect(parsed.records[0].asset).toEqual({ type: "credit_alphanum4", code: "USD", issuer: keys.extra });
  });
});
