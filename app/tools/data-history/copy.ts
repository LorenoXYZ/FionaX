import type { DataHistoryErrorCode } from "./types";

export const copy = {
  title: "Account Data Change History",
  idle: "Replay one manage_data key from a pasted snapshot and ordered Horizon records. Processing stays in this browser tab.",
  loading: "Replaying pasted records locally…",
  empty: "Paste a JSON document with network, accountId, name, snapshot and records. Load the annotated sample to see a complete replay.",
  emptyResult: "No successful manage_data changes for this account and key were applied. The snapshot is the current value.",
  incomplete: "The supplied history has gaps or missing fields. Applied steps are shown, but the replay is not a complete proof.",
  reconstructed: "Every supplied successful change for this account and key was applied in paging-token order.",
  sampleHelp: "The sample is synthetic public data. Expected steps: write two, rewrite two, delete, then two writes in one transaction.",
  errors: {
    invalid_input: "Fix the highlighted fields and paste public account data only.",
    malformed_data: "A name, base64 value, account or record field is malformed.",
    too_large: "Keep the paste within 120,000 characters and 200 records.",
    secret_rejected: "Secret seeds and secret-bearing fields are not accepted.",
    unsupported_variant: "Use testnet or mainnet and Horizon manage_data records."
  } satisfies Record<DataHistoryErrorCode, string>
};
