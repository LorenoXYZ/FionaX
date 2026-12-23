import { SAMPLE_ATTEMPTS, SAMPLE_EXPECTED } from "@/app/tools/submission-timeline/lib/sample-data";

export const annotatedSample = {
  title: "Annotated submission attempt sample",
  json: JSON.stringify(SAMPLE_ATTEMPTS, null, 2),
  expected: SAMPLE_EXPECTED
};
