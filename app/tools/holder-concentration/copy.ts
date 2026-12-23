import type { HolderConcentrationErrorCode } from "@/app/tools/holder-concentration/types";

export const copy = {
  title: "Trustline Holder Concentration",
  eyebrow: "Assets & Trustlines",
  idle: "Measure how concentrated one issued asset is from a dated list of trustline balances. Processing stays in this browser tab.",
  loading: "Ranking holders locally…",
  empty: "Paste a dated snapshot or load the annotated sample. Include network, snapshotAt, the full asset identity, and Horizon-style trustline rows.",
  emptyResult: "This snapshot is valid, but no trustline row matches the declared asset. Other issuers are listed as exclusions.",
  zeroSupply: "Matching holders were found, but every observed balance is zero. Shares cannot be computed from a zero observed supply.",
  incomplete: "This page is incomplete. Shares use observed balances only and do not stand in for the full holder set.",
  denominator: "The denominator is the sum of observed matching balances only. Circulating supply, issuer inventory, and unseen pages are not included.",
  loadSample: "Load sample",
  analyze: "Measure concentration",
  analyzing: "Measuring…",
  reset: "Reset",
  inputLabel: "Trustline snapshot JSON",
  topNLabel: "Top-N holders",
  fileLabel: "Local JSON file",
  inputHelp: "Offline only. Maximum 200 rows and 256,000 characters. Do not paste a secret seed. Amounts are decimal strings with up to seven places.",
  sampleNote: "The sample includes four USD holders, a same-code row from another issuer, and annotated expected totals.",
  errors: {
    invalid_input: "Paste a snapshot object first. Empty input is not a holder list.",
    malformed_data: "The JSON could not be read. Check braces, quotes and commas.",
    unsupported_variant: "Use a snapshot object or a Horizon page that also carries network, snapshotAt and asset identity.",
    too_large: "Keep the paste within 200 rows and 256,000 characters.",
    secret_rejected: "A secret seed was rejected and was not stored.",
    identity_invalid: "Fix the snapshot identity fields named below.",
    row_invalid: "Fix the trustline rows named below."
  } satisfies Record<HolderConcentrationErrorCode, string>
};
