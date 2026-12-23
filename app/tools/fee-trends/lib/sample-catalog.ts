import type { SampleCatalogEntry } from "@/app/tools/fee-trends/types";

const chargedStart = {
  min: "100",
  max: "1000",
  mode: "100",
  p10: "100",
  p20: "100",
  p30: "100",
  p40: "100",
  p50: "100",
  p60: "120",
  p70: "150",
  p80: "200",
  p90: "250",
  p95: "400",
  p99: "800"
};

const chargedEnd = {
  ...chargedStart,
  p50: "140",
  p90: "300"
};

const maxStart = {
  min: "100",
  max: "5000",
  mode: "200",
  p10: "100",
  p20: "150",
  p30: "180",
  p40: "200",
  p50: "250",
  p60: "300",
  p70: "400",
  p80: "500",
  p90: "800",
  p95: "1200",
  p99: "2000"
};

const maxEnd = {
  ...maxStart,
  p50: "280",
  p90: "900"
};

export const SAMPLE_SNAPSHOTS = [
  {
    observed_at: "2026-03-01T00:00:00Z",
    last_ledger: "1000",
    last_ledger_base_fee: "100",
    ledger_capacity_usage: "0.41",
    network: "Test SDF Network ; September 2015",
    fee_charged: chargedStart,
    max_fee: maxStart
  },
  {
    observed_at: "2026-03-02T00:00:00Z",
    last_ledger: "2000",
    last_ledger_base_fee: "100",
    ledger_capacity_usage: "0.55",
    network: "Test SDF Network ; September 2015",
    fee_charged: chargedEnd,
    max_fee: maxEnd
  }
];

export const annotatedSample: SampleCatalogEntry = {
  title: "Two-day testnet fee_stats",
  annotation:
    "Snapshot 1 at ledger 1000 reports charged p50=100 and p90=250, with maximum-bid p50=250 and p90=800. Snapshot 2 at ledger 2000 reports charged p50=140 and p90=300, with maximum-bid p50=280 and p90=900.",
  json: JSON.stringify(
    {
      interval: { from: "2026-03-01T00:00:00Z", to: "2026-03-02T00:00:00Z" },
      snapshots: SAMPLE_SNAPSHOTS
    },
    null,
    2
  ),
  expected: {
    chargedP50AbsoluteChange: "40",
    chargedP90AbsoluteChange: "50",
    maxFeeP50AbsoluteChange: "30",
    maxFeeP90AbsoluteChange: "100",
    sampleCount: 2
  }
};

export function sampleJson(): string {
  return annotatedSample.json;
}
