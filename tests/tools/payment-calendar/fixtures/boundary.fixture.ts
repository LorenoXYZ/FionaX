import {
  ISSUER_A,
  ISSUER_B,
  MONTHLY,
  MUXED,
  MUXED_ID,
  WEEKLY,
  exportPage,
  paymentRecord
} from "./keys.fixture";

/** January 31 through leap-year February, plus a non-leap February and a 12-hour weekly drift. */
export const boundaryRecords = [
  paymentRecord({ id: "1", created_at: "2024-01-31T08:00:00Z", to: MONTHLY, amount: "50.0000000" }),
  paymentRecord({ id: "2", created_at: "2024-02-29T08:00:00Z", to: MONTHLY, amount: "50.0000000" }),
  paymentRecord({ id: "3", created_at: "2024-03-31T08:00:00Z", to: MONTHLY, amount: "50.0000000" }),
  paymentRecord({ id: "4", created_at: "2023-01-31T08:00:00Z", to: WEEKLY, amount: "7.0000000" }),
  paymentRecord({ id: "5", created_at: "2023-02-28T08:00:00Z", to: WEEKLY, amount: "7.0000000" }),
  paymentRecord({ id: "6", created_at: "2023-03-31T08:00:00Z", to: WEEKLY, amount: "7.0000000" }),
  paymentRecord({
    id: "7",
    created_at: "2024-03-04T09:00:00Z",
    to: WEEKLY,
    amount: "25.0000000",
    asset: { type: "credit_alphanum4", code: "USDC", issuer: ISSUER_A }
  }),
  paymentRecord({
    id: "8",
    created_at: "2024-03-11T21:00:00Z",
    to: WEEKLY,
    amount: "25.0000000",
    asset: { type: "credit_alphanum4", code: "USDC", issuer: ISSUER_A }
  }),
  paymentRecord({
    id: "9",
    created_at: "2024-03-18T09:00:00Z",
    to: WEEKLY,
    amount: "25.0000000",
    asset: { type: "credit_alphanum4", code: "USDC", issuer: ISSUER_A }
  }),
  paymentRecord({
    id: "10",
    created_at: "2024-03-04T09:00:00Z",
    to: WEEKLY,
    amount: "25.0000000",
    asset: { type: "credit_alphanum4", code: "USDC", issuer: ISSUER_B }
  }),
  paymentRecord({
    id: "11",
    created_at: "2024-01-31T10:00:00Z",
    to: MONTHLY,
    amount: "10.0000000",
    muxed: { address: MUXED, id: MUXED_ID }
  }),
  paymentRecord({
    id: "12",
    created_at: "2024-02-29T10:00:00Z",
    to: MONTHLY,
    amount: "10.0000000",
    muxed: { address: MUXED, id: MUXED_ID }
  }),
  paymentRecord({
    id: "13",
    created_at: "2024-03-31T10:00:00Z",
    to: MONTHLY,
    amount: "10.0000000",
    muxed: { address: MUXED, id: MUXED_ID }
  })
];

export const boundaryExport = exportPage(boundaryRecords);
