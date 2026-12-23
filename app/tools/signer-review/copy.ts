import type { SignerReviewErrorCode } from "@/app/tools/signer-review/types";

export const copy = {
  title: "Inactive Signer Review",
  idle: "Compare a pasted public signer list with a separate usage export inside a time window you choose. Processing stays in this browser.",
  loading: "Joining signer identities locally…",
  empty: "Paste a signer list and usage export, then choose a time window. Load the annotated sample to see the expected grouping. Secret seeds are rejected.",
  emptyResult: "The input is valid, but the signer list has no rows to review.",
  incomplete: "Some evidence is missing. Findings stay visible, and missing observations are not treated as a reason to remove a signer.",
  complete: "Every listed signer was joined by exact key, type, and account inside the selected window.",
  noRemoval: "Missing or older observations do not justify removing a signer. This review never recommends removal from absent data.",
  sampleHelp: "The annotated sample includes two accounts that share one key, one key with no observations, and coverage dates on every finding.",
  loadSample: "Load sample",
  replaceHint: "Replace the pasted JSON to review a different export. Previous results are discarded when you inspect or reset.",
  inspect: "Review signers",
  inspecting: "Reviewing…",
  reset: "Reset",
  summaryTab: "Summary",
  detailTab: "Detail",
  errors: {
    invalid_input: "Fix the highlighted fields. Public keys only; secret seeds are not accepted.",
    malformed_data: "The JSON or a referenced row could not be read. Check the row or field path in each error.",
    unsupported_variant: "Use the documented signer types and a JSON object with signers and observations arrays.",
    too_large: "Reduce the paste to the documented character and row limits before inspecting."
  } satisfies Record<SignerReviewErrorCode, string>
};
