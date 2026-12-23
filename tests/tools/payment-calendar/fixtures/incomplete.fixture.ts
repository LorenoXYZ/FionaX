import { MONTHLY, exportPage, paymentRecord } from "./keys.fixture";

export const truncatedExport = exportPage(
  [
    paymentRecord({ id: "1", created_at: "2024-01-15T12:00:00Z", to: MONTHLY, amount: "100.0000000" }),
    paymentRecord({ id: "2", created_at: "2024-02-15T12:00:00Z", to: MONTHLY, amount: "100.0000000" }),
    paymentRecord({ id: "3", created_at: "2024-03-15T12:00:00Z", to: MONTHLY, amount: "100.0000000" })
  ],
  {
    _links: {
      next: { href: "https://horizon-testnet.stellar.org/accounts/example/payments?cursor=3" }
    }
  }
);

export const twoPaymentExport = exportPage([
  paymentRecord({ id: "1", created_at: "2024-01-15T12:00:00Z", to: MONTHLY, amount: "100.0000000" }),
  paymentRecord({ id: "2", created_at: "2024-02-15T12:00:00Z", to: MONTHLY, amount: "100.0000000" })
]);

export const unknownNetworkExport = JSON.stringify({
  as_of: "2024-04-02T00:00:00Z",
  _embedded: {
    records: [
      paymentRecord({ id: "1", created_at: "2024-01-15T12:00:00Z", to: MONTHLY, amount: "100.0000000" }),
      paymentRecord({ id: "2", created_at: "2024-02-15T12:00:00Z", to: MONTHLY, amount: "100.0000000" }),
      paymentRecord({ id: "3", created_at: "2024-03-15T12:00:00Z", to: MONTHLY, amount: "100.0000000" })
    ]
  }
});

export const emptyRecordsExport = exportPage([]);
