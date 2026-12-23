import { SAMPLE_EXPORT } from "@/app/tools/payment-calendar/lib/sample-export";
import { ISSUER_A, MONTHLY, ONE_OFF, WEEKLY, exportPage, paymentRecord } from "./keys.fixture";

export const normalExport = SAMPLE_EXPORT;

export const normalRecords = [
  paymentRecord({ id: "101", created_at: "2024-01-15T12:00:00Z", to: MONTHLY, amount: "100.0000000" }),
  paymentRecord({ id: "102", created_at: "2024-02-15T12:00:00Z", to: MONTHLY, amount: "100.0000000" }),
  paymentRecord({ id: "103", created_at: "2024-03-15T12:00:00Z", to: MONTHLY, amount: "100.0000000" }),
  paymentRecord({
    id: "201",
    created_at: "2024-03-04T09:00:00Z",
    to: WEEKLY,
    amount: "25.0000000",
    asset: { type: "credit_alphanum4", code: "USDC", issuer: ISSUER_A }
  }),
  paymentRecord({
    id: "202",
    created_at: "2024-03-11T09:00:00Z",
    to: WEEKLY,
    amount: "25.0000000",
    asset: { type: "credit_alphanum4", code: "USDC", issuer: ISSUER_A }
  }),
  paymentRecord({
    id: "203",
    created_at: "2024-03-18T09:00:00Z",
    to: WEEKLY,
    amount: "25.0000000",
    asset: { type: "credit_alphanum4", code: "USDC", issuer: ISSUER_A }
  }),
  paymentRecord({
    id: "204",
    created_at: "2024-04-01T09:00:00Z",
    to: WEEKLY,
    amount: "25.0000000",
    asset: { type: "credit_alphanum4", code: "USDC", issuer: ISSUER_A }
  }),
  paymentRecord({ id: "501", created_at: "2024-03-10T16:00:00Z", to: ONE_OFF, amount: "1.0000000" })
];

export const compactNormalExport = exportPage(normalRecords);
