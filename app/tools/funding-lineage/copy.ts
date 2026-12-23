import type { FundingLineageErrorCode } from "./types";

export const copy = {
  title: "Account Funding Lineage",
  eyebrow: "Accounts",
  idle: "Paste public Horizon create_account operations and trace how a selected account was funded. Processing stays in this browser.",
  loading: "Tracing funding locally…",
  emptyGuidance: "Load the annotated sample or paste a bounded set of successful create_account records. Secret seeds are rejected.",
  emptyResult: "No successful create_account record funds the selected account in this paste.",
  incomplete: "The path is only as complete as the pasted evidence. Missing ancestors are flagged and are not filled in.",
  ownerCaveat: "A shared funding source is not evidence of a common owner. Recreation after a merge starts a new incarnation of the same address.",
  sampleHelp: "The sample includes two accounts funded by the same source and an address recreated after a merge.",
  expectedSample: "Expected sample result: earliest path ACCOUNT_B ← FUNDER_A ← ROOT, later recreation ACCOUNT_B ← OTHER, shared funder FUNDER_A for ACCOUNT_B and ACCOUNT_C, and no ownership claim.",
  errors: {
    invalid_input: "Fix the highlighted fields and try again.",
    malformed_data: "The pasted JSON could not be read as create_account records.",
    unsupported_variant: "This paste uses a network or record variant this tool does not support.",
    too_large: "The paste exceeds the documented character, row, or account limit.",
    secret_rejected: "Secret seeds are not accepted. Paste public G account IDs and Horizon records only.",
    empty_result: "The input is valid, but it does not contain a successful creation for the selected account."
  } satisfies Record<FundingLineageErrorCode, string>
};
