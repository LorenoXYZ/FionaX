import { describe, expect, it } from "vitest";
import { containsSecretSeed, startsWithSecretMarker } from "@/app/tools/contract-frequency/lib/secrets";
import { secretSeed } from "./fixtures/malformed.fixture";

describe("secret rejection helpers", () => {
  it("detects a leading secret marker and an embedded seed", () => {
    expect(startsWithSecretMarker(`  ${secretSeed}`)).toBe(true);
    expect(containsSecretSeed(`{"note":"${secretSeed}"}`)).toBe(true);
    expect(startsWithSecretMarker("{ \"network\": \"testnet\" }")).toBe(false);
  });
});
