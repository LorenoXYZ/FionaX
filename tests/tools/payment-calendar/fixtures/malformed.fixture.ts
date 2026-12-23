import { MONTHLY, paymentRecord } from "./keys.fixture";

export const malformedJson = "{not-json";

export const malformedAmountExport = JSON.stringify({
  network: "testnet",
  _embedded: {
    records: [
      paymentRecord({
        id: "1",
        created_at: "2024-01-15T12:00:00Z",
        to: MONTHLY,
        amount: "100.0000000"
      }),
      {
        ...paymentRecord({
          id: "2",
          created_at: "not-a-date",
          to: MONTHLY,
          amount: "12.12345678"
        })
      }
    ]
  }
});

export const missingRecordsExport = JSON.stringify({ network: "testnet", hello: true });
