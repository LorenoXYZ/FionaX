import { describe, expect, it } from "vitest";
import { validateRpcBatchInput } from "@/app/tools/rpc-batch-matcher/schema";
import { indexRequests } from "@/app/tools/rpc-batch-matcher/lib/request-index";
import { boundary } from "./fixtures/boundary.fixture";
import { incomplete } from "./fixtures/incomplete.fixture";
describe("request index", () => {
  it("separates numeric and string IDs", () => {
    const parsed = validateRpcBatchInput(boundary);
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    const index = indexRequests(parsed.input.requests);
    expect([...index.calls.keys()]).toEqual(["number:7", "string:7"]);
  });
  it("keeps duplicate calls together without overwriting", () => {
    const parsed = validateRpcBatchInput(incomplete);
    if (!parsed.ok) throw new Error(parsed.error.message);
    expect(indexRequests(parsed.input.requests).calls.get("number:4")).toHaveLength(2);
  });
});
