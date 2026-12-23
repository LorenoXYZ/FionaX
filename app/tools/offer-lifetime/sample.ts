import { SAMPLE_EFFECTS, SAMPLE_EXPECTED } from "@/app/tools/offer-lifetime/lib/sample-data";

export const annotatedSample = {
  title: "Annotated offer lifetime sample",
  json: JSON.stringify(SAMPLE_EFFECTS, null, 2),
  expected: SAMPLE_EXPECTED
};
