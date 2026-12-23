import { describe, expect, it } from "vitest";
import { validateFixtureInput } from "@/app/tools/fixture-redaction/schema";
import { selectFields } from "@/app/tools/fixture-redaction/lib/field-selection";
import { normal, normalPaths } from "./fixtures/normal.fixture";
import { boundary } from "./fixtures/boundary.fixture";
function parse(raw: string, fields = "") { const parsed = validateFixtureInput(raw, fields); if (!parsed.ok) throw Error(parsed.error.message); return parsed.input; }
describe("field selection", () => {
  it("uses stable replacements for repeated accounts and escapes field names", () => {
    const result = selectFields(parse(normal, normalPaths));
    expect(result.findings.map(({ path, replacement }) => [path, replacement])).toEqual([
      ["/account_id", "ACCOUNT_1"], ["/records/0/account", "ACCOUNT_1"],
      ["/records/0/memo", "[MEMO REDACTED]"], ["/note~1for~0review", "[REDACTED]"]
    ]);
    expect(result.preserved).toContain("/asset_issuer");
  });
  it("traverses nested arrays", () => {
    expect(selectFields(parse(boundary)).findings[0].path).toBe("/rows/0/0/account");
  });
});
