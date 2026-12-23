import { expect, it } from "vitest";
import { formatRow } from "@/app/tools/rpc-batch-matcher/lib/format";
it("formats typed IDs and source references", () => {
  expect(formatRow({ row: "Requests line 2", id: "7", method: "getHealth" })).toBe('Requests line 2 · getHealth · ID "7"');
  expect(formatRow({ row: "Requests line 3", id: 7 })).toBe("Requests line 3 · ID 7");
});
