import type { SampleCatalogEntry } from "@/app/tools/token-event-ledger/types";

export const SAMPLE_ACCOUNT = "GCFIRY65OQE7DFP5KLNS2PF2LVZMUZYJX4OZIEQ36N2IQANUB5XVYOJR";
export const SAMPLE_SENDER = "GCATS5YOVB6ROX2WUNKGNQ2MP3GMXDMKSG2O4N5CLX3A6W4PZGZZI55U";
export const SAMPLE_DEST = "GDWUSKGGFDI4FRXK5EBTRECZSVQSSWJHHJOGH6JWG3AUMFFMQ435DIAG";
export const SAMPLE_OTHER = "GDFJHLAXAUMHA4OWPOB4P7YO72AQR2HMIUYFOXLXE2DZGM633K7HZDQP";
export const SAMPLE_TOKEN_1 = "CB2G623FNYWWK5TFNZ2C23DFMRTWK4RNMMYQAAAAAAAAAAAAAAAAB2R5";
export const SAMPLE_TOKEN_2 = "CB2G623FNYWWK5TFNZ2C23DFMRTWK4RNMMZAAAAAAAAAAAAAAAAAA5JY";
export const SAMPLE_TOKEN_3 = "CB2G623FNYWWK5TFNZ2C23DFMRTWK4RNMMZQAAAAAAAAAAAAAAAAAAB3";

export const SAMPLE_EVENTS = [
  {
    id: "evt-c1-in-1",
    contractId: SAMPLE_TOKEN_1,
    ledger: "1000",
    from: SAMPLE_SENDER,
    to: SAMPLE_ACCOUNT,
    amount: "100",
    decimals: 7
  },
  {
    id: "evt-c1-out-1",
    contractId: SAMPLE_TOKEN_1,
    ledger: "1001",
    from: SAMPLE_ACCOUNT,
    to: SAMPLE_DEST,
    amount: "40",
    decimals: 7
  },
  {
    id: "evt-c2-in-1",
    contractId: SAMPLE_TOKEN_2,
    ledger: "1002",
    from: SAMPLE_OTHER,
    to: SAMPLE_ACCOUNT,
    amount: "5",
    decimals: 7
  }
];

export const annotatedSample: SampleCatalogEntry = {
  title: "Two-token account statement",
  annotation:
    "Event evt-c1-in-1 credits 100 raw units of token C1 to account A. Event evt-c1-out-1 sends 40 raw units of C1 from A to C. Event evt-c2-in-1 credits 5 raw units of token C2 to A. Both contracts declare 7 decimals.",
  json: JSON.stringify(
    {
      network: "Test SDF Network ; September 2015",
      account: SAMPLE_ACCOUNT,
      events: SAMPLE_EVENTS
    },
    null,
    2
  ),
  expected: {
    account: SAMPLE_ACCOUNT,
    token1: SAMPLE_TOKEN_1,
    token2: SAMPLE_TOKEN_2,
    token1Net: "+60",
    token2Net: "+5",
    eventCount: 3
  }
};

export function sampleJson(): string {
  return annotatedSample.json;
}
