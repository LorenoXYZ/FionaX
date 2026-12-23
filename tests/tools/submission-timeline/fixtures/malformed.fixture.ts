import { HASH_DUPLICATE } from "@/app/tools/submission-timeline/lib/sample-data";

export const malformedHashAttempt = {
  network: "testnet",
  hash: "not-a-hash",
  timestamp: "2026-03-01T12:00:00.000Z",
  method: "sendTransaction",
  status: "PENDING"
};

export const malformedTimestampAttempt = {
  network: "testnet",
  hash: HASH_DUPLICATE,
  timestamp: "yesterday",
  method: "getTransaction",
  status: "NOT_FOUND"
};

export const secretSeed = `S${"A".repeat(55)}`;

export const mixedEnvelope = [{ attempts: [] }, { method: "sendTransaction" }];
