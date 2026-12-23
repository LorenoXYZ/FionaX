import { describe, expect, it } from "vitest";
import { identityKey } from "@/app/tools/signer-review/lib/identity";
import { buildUsageIndex, joinSigners } from "@/app/tools/signer-review/lib/usage-index";
import { validateSignerReviewInput } from "@/app/tools/signer-review/schema";
import { boundaryJson, boundaryWindow } from "@/tests/tools/signer-review/fixtures/boundary.fixture";
import { accountA, accountB, normalJson, normalWindow, sharedKey, unusedKey } from "@/tests/tools/signer-review/fixtures/normal.fixture";

describe("usage index", () => {
  it("joins only exact key, type, and account inside the window", () => {
    const validated = validateSignerReviewInput(normalJson, normalWindow.start, normalWindow.end);
    expect(validated.ok).toBe(true);
    if (!validated.ok) return;
    const index = buildUsageIndex(validated.input);
    const joined = joinSigners(validated.input, index);
    const sharedA = joined.find((row) => row.account === accountA && row.key === sharedKey);
    const sharedB = joined.find((row) => row.account === accountB && row.key === sharedKey);
    const unused = joined.find((row) => row.key === unusedKey);
    expect(sharedA?.lastObservedUse).toBe("2026-02-10T12:00:00.000Z");
    expect(sharedB?.lastObservedUse).toBe("2026-01-05T08:30:00.000Z");
    expect(unused?.lastObservedUse).toBeNull();
    expect(unused?.evidence).toBe("unobserved");
    expect(unused?.notes.join(" ")).toMatch(/never recommends removal|does not justify removing/i);
    expect(identityKey(accountA, "ed25519_public_key", sharedKey)).not.toBe(identityKey(accountB, "ed25519_public_key", sharedKey));
  });

  it("keeps inclusive window bounds and excludes the instant before start", () => {
    const validated = validateSignerReviewInput(boundaryJson, boundaryWindow.start, boundaryWindow.end);
    expect(validated.ok).toBe(true);
    if (!validated.ok) return;
    const joined = joinSigners(validated.input, buildUsageIndex(validated.input));
    expect(joined[0].lastObservedUse).toBe("2026-01-01T00:00:00.000Z");
    expect(joined[1].lastObservedUse).toBeNull();
    expect(buildUsageIndex(validated.input).excluded.some((item) => item.reason === "outside_window")).toBe(true);
  });
});
