import { expect, it } from "vitest";
import { formatFinding } from "@/app/tools/fixture-redaction/lib/format";
it("formats a path with the finding type", () => {
  expect(formatFinding({ kind: "memo", path: "/records/0/memo", replacement: "[MEMO REDACTED]" })).toBe("Memo at /records/0/memo");
});
