import {
  SAMPLE_ACCOUNT_A,
  SAMPLE_ACCOUNT_B,
  SAMPLE_DOCUMENT,
  SAMPLE_HASH_KEY,
  SAMPLE_KEY_ACTIVE,
  SAMPLE_KEY_SHARED,
  SAMPLE_KEY_UNUSED,
  SAMPLE_WINDOW
} from "@/app/tools/signer-review/sample";

export const normalWindow = SAMPLE_WINDOW;
export const normalDocument = SAMPLE_DOCUMENT;
export const normalJson = JSON.stringify(SAMPLE_DOCUMENT);
export {
  SAMPLE_ACCOUNT_A as accountA,
  SAMPLE_ACCOUNT_B as accountB,
  SAMPLE_HASH_KEY as hashKey,
  SAMPLE_KEY_ACTIVE as activeKey,
  SAMPLE_KEY_SHARED as sharedKey,
  SAMPLE_KEY_UNUSED as unusedKey
};
