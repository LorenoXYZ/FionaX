import { describe, expect, it } from "vitest";
import { validateRefundCoverageInput } from "@/app/tools/refund-coverage/schema";
import { linkRefunds } from "@/app/tools/refund-coverage/lib/refund-links";
import { normalCsv } from "@/tests/tools/refund-coverage/fixtures/normal.fixture";
import { boundaryCsv } from "@/tests/tools/refund-coverage/fixtures/boundary.fixture";
function parse(csv: string) { const parsed = validateRefundCoverageInput(csv); if (!parsed.ok) throw new Error(parsed.error.message); return parsed.input; }
describe("explicit refund links", () => {
  it("links two partial refunds to the referenced payment", () => {
    expect(linkRefunds(parse(normalCsv)).links.get("pay-1")?.map((r) => r.id)).toEqual(["ref-1", "ref-2"]);
  });
  it("accepts a refund before its payment and rejects duplicate IDs at the link boundary", () => {
    expect(linkRefunds(parse(boundaryCsv)).links.get("p1")?.map((row) => row.id)).toEqual(["r1"]);
    const rows = parse(normalCsv);
    expect(() => linkRefunds([...rows, { ...rows[1], row: 5 }])).toThrow(/Row 5, id: duplicate/);
  });
  it("never matches equal amounts without an explicit reference", () => {
    const csv = normalCsv.replace("ref-1,pay-1,300", "ref-1,missing,1000");
    expect(linkRefunds(parse(csv)).unapplied[0].reason).toBe("unknown_reference");
  });
  it("excludes asset, destination and network mismatches", () => {
    for (const [from, to, reason] of [
      ["300,USDC:GISSUER", "300,USDC:OTHER", "asset_mismatch"],
      ["USDC:GISSUER,merchant-A", "USDC:GISSUER,merchant-B", "destination_mismatch"],
      ["merchant-A,testnet", "merchant-A,pubnet", "network_mismatch"]
    ]) {
      const original = normalCsv.split("\n")[2];
      const csv = normalCsv.replace(original, original.replace(from, to));
      const result = linkRefunds(parse(csv));
      expect(result.unapplied[0]?.reason).toBe(reason);
    }
  });
});
