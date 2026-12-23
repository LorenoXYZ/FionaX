import { expect, it } from "vitest";
import { formatLedger, formatSeconds, formatSignedLedger, sourceRef } from "@/app/tools/ingestion-lag/lib/format";
it("formats signed and exact values with source references", () => {
  expect(formatLedger(900719925474099312345n)).toBe("900719925474099312345");
  expect(formatSignedLedger(5n)).toBe("+5");
  expect(formatSignedLedger(-2n)).toBe("-2");
  expect(formatSeconds(1.25)).toBe("1.25 s");
  expect(sourceRef("horizon", 2)).toBe("horizon[2]");
});
