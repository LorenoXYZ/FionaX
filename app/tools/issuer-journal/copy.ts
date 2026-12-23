import type { ExclusionKind, FlowKind, IssuerJournalErrorCode } from "@/app/tools/issuer-journal/types";

export const copy = {
  title: "Asset Issuance and Redemption Journal",
  idle: "Paste a bounded set of Horizon payment operations and classify issuance, redemptions and peer transfers for one issued asset.",
  loading: "Building the journal locally…",
  emptyIdle: "Paste an envelope with network, asset identity and Horizon payment rows, or load the annotated sample. Processing stays in this browser tab.",
  emptyResult: "No successful payments for the selected asset remain after exclusions. Mixed issuers, failed payments and unsupported operations stay listed with their input rows.",
  incomplete: "Incomplete evidence: some rows are missing required fields. Totals include only complete successful payments for the selected asset and are not a final issuance figure.",
  supplyCaveat: "Cumulative net movement is issues minus redemptions in this pasted set. It is not the asset's total supply.",
  sampleHelp: "Load the annotated sample, replace the JSON with your own public Horizon data, or reset to clear previous results.",
  errors: {
    invalid_input: "The request is incomplete or not valid yet. Check the highlighted field or row.",
    malformed_data: "The JSON or a payment field is malformed. Check decimal amounts, identifiers and asset fields.",
    unsupported_variant: "Use an issued credit_alphanum4 or credit_alphanum12 asset and Horizon payment rows.",
    too_large: "Limit input to 100 rows and 256,000 characters.",
    secret_rejected: "Secret seeds are not accepted. Paste public Horizon JSON only."
  } satisfies Record<IssuerJournalErrorCode, string>,
  flow: {
    issuer_to_holder: "Issuer to holder",
    holder_to_issuer: "Holder to issuer",
    peer: "Peer transfer"
  } satisfies Record<FlowKind, string>,
  exclusion: {
    failed_payment: "Failed payment",
    mixed_issuer: "Mixed issuer",
    other_asset: "Other asset",
    unsupported_operation: "Unsupported operation",
    self_transfer: "Issuer self-transfer",
    malformed: "Malformed row",
    incomplete: "Incomplete evidence"
  } satisfies Record<ExclusionKind, string>
};
