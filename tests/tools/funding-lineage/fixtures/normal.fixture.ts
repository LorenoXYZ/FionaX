import { annotatedSample, SAMPLE_ACCOUNTS, sampleExpected } from "@/app/tools/funding-lineage/lib/sample";
import { loadAnnotatedSample } from "@/app/tools/funding-lineage/lib/sample";

export const normalDocument = annotatedSample;
export const normalAccounts = SAMPLE_ACCOUNTS;
export const normalExpected = sampleExpected;
export const normalPaste = loadAnnotatedSample();
