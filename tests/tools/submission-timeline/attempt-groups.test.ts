import { describe, expect, it } from "vitest";
import { validateSubmissionTimelineInput } from "@/app/tools/submission-timeline/schema";
import { indexAttemptGroups } from "@/app/tools/submission-timeline/lib/attempt-groups";
import { HASH_DUPLICATE, normalAttempts } from "@/tests/tools/submission-timeline/fixtures/normal.fixture";
import { epochMillisecondAttempt, nestedRpcAttempt, tiedTimestampAttempts } from "@/tests/tools/submission-timeline/fixtures/boundary.fixture";
import { malformedHashAttempt, malformedTimestampAttempt } from "@/tests/tools/submission-timeline/fixtures/malformed.fixture";

function index(raw: unknown) {
  const validated = validateSubmissionTimelineInput(JSON.stringify(raw));
  if (!validated.ok) throw new Error(validated.error.message);
  return indexAttemptGroups(validated.input.rows, validated.input.network);
}

describe("indexAttemptGroups", () => {
  it("groups by network and hash and orders timestamps with stable ties", () => {
    const indexed = index(tiedTimestampAttempts);
    expect(indexed.groups).toHaveLength(1);
    expect(indexed.groups[0]?.attempts.map((attempt) => attempt.id)).toEqual(["tie-2", "tie-1"]);
    expect(indexed.groups[0]?.attempts.map((attempt) => attempt.row)).toEqual([1, 2]);
  });

  it("keeps the same hash on two networks as separate groups", () => {
    const indexed = index([
      ...tiedTimestampAttempts,
      {
        network: "mainnet",
        hash: HASH_DUPLICATE,
        timestamp: "2026-03-01T12:00:01.000Z",
        method: "sendTransaction",
        status: "PENDING"
      }
    ]);
    expect(indexed.groups.map((group) => group.network)).toEqual(["testnet", "mainnet"]);
  });

  it("accepts nested RPC envelopes, epoch milliseconds and uppercase hashes", () => {
    const nested = index([nestedRpcAttempt]);
    expect(nested.attempts[0]).toMatchObject({ method: "getTransaction", status: "SUCCESS", hash: HASH_DUPLICATE });
    const epoch = index([epochMillisecondAttempt]);
    expect(epoch.attempts[0]?.hash).toBe(HASH_DUPLICATE);
    expect(epoch.attempts[0]?.network).toBe("Public Global Stellar Network ; September 2015");
    expect(epoch.attempts[0]?.timestampMs).toBe(1772366400000n);
  });

  it("excludes unrelated methods and reports malformed rows with field references", () => {
    const indexed = index(normalAttempts);
    expect(indexed.exclusions).toHaveLength(1);
    expect(indexed.exclusions[0]?.type).toBe("getHealth");
    const malformed = index([malformedHashAttempt, malformedTimestampAttempt, nestedRpcAttempt]);
    expect(malformed.rowErrors.map((error) => error.field)).toEqual(["hash", "timestamp"]);
    expect(malformed.rowErrors[0]?.row).toBe(1);
    expect(malformed.attempts).toHaveLength(1);
  });
});
