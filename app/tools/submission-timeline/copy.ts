import type { SubmissionTimelineErrorCode } from "@/app/tools/submission-timeline/types";

export const copy = {
  title: "Transaction Submission Attempt Timeline",
  idle: "Paste a redacted list of RPC send and poll attempts to explain a delayed submission.",
  loading: "Grouping submission attempts locally…",
  empty:
    "Paste a JSON array of RPC attempts, an { attempts } object, or groups with network and hash. Include sendTransaction and getTransaction rows with timestamps.",
  emptyResult: "The JSON parsed, but no sendTransaction or getTransaction attempts remained after exclusions.",
  incomplete:
    "Some hashes have no observed SUCCESS or FAILED result. Repeated NOT_FOUND or DUPLICATE rows stay marked as incomplete evidence.",
  contradiction: "Contradictory status evidence is listed with the source rows. Do not treat a later poll as rewriting the first terminal result.",
  errors: {
    invalid_input: "Paste at least one public RPC attempt. Secret keys are rejected.",
    malformed_data: "The JSON or an attempt row is malformed. Check the row and field references.",
    unsupported_variant: "Use sendTransaction and getTransaction records with known RPC statuses.",
    too_large: "Limit input to 200 attempts, 100 groups and 256,000 characters."
  } satisfies Record<SubmissionTimelineErrorCode, string>,
  caveat:
    "This viewer never submits transactions. Elapsed time is measured from the first ordered attempt to the first observed SUCCESS or FAILED. Equal timestamps keep paste order.",
  sampleNotes: [
    "Hash a is submitted, retried as DUPLICATE, polled as NOT_FOUND, then SUCCESS after 8000 ms.",
    "Hash b is submitted and polled twice as NOT_FOUND with no terminal result, so the group stays incomplete.",
    "Hash c on mainnet observes SUCCESS and later FAILED, which is contradictory status evidence.",
    "A getHealth row is excluded so the first indexing step stays inspectable."
  ]
};
