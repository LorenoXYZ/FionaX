import { sampleAccount } from "@/app/tools/fixture-redaction/lib/sample";
export const normal = JSON.stringify({ account_id: sampleAccount, records: [{ account: sampleAccount, memo: "hello" }], "note/for~review": "private note", asset_issuer: sampleAccount });
export const normalPaths = "/note~1for~0review";
