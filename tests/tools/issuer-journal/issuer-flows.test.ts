import { describe, expect, it } from "vitest";
import { classifyIssuerFlows, classifyPayment } from "@/app/tools/issuer-journal/lib/issuer-flows";
import { parsePaymentOperation } from "@/app/tools/issuer-journal/lib/payment-ops";
import { holderA, holderB, issuer, otherIssuer, payment, selectedAsset } from "@/tests/tools/issuer-journal/fixtures/normal.fixture";
import { maxStroopPayment, oneStroopPayment, zeroAmountPayment } from "@/tests/tools/issuer-journal/fixtures/boundary.fixture";
import { badAccountRow, negativeAmountRow } from "@/tests/tools/issuer-journal/fixtures/malformed.fixture";
import { missingAmountRow, missingFromRow, missingSuccessRow } from "@/tests/tools/issuer-journal/fixtures/incomplete.fixture";

describe("issuer flow classification", () => {
  it("classifies issuer-to-holder, holder-to-issuer and peer transfers", () => {
    const flows = classifyIssuerFlows(
      [
        payment({ id: "1", from: issuer, to: holderA, amount: "10.0000000" }),
        payment({ id: "2", from: holderA, to: issuer, amount: "3.0000000" }),
        payment({ id: "3", from: holderA, to: holderB, amount: "2.0000000" })
      ],
      selectedAsset
    );
    expect(flows.classified.map((row) => row.kind)).toEqual(["issuer_to_holder", "holder_to_issuer", "peer"]);
    expect(flows.issuerToHolderCount).toBe(1);
    expect(flows.holderToIssuerCount).toBe(1);
    expect(flows.peerCount).toBe(1);
  });

  it("excludes failed payments and mixed issuers", () => {
    const flows = classifyIssuerFlows(
      [
        payment({ id: "4", transaction_successful: false }),
        payment({ id: "5", from: otherIssuer, asset_issuer: otherIssuer, amount: "7.0000000" })
      ],
      selectedAsset
    );
    expect(flows.classified).toHaveLength(0);
    expect(flows.excluded.map((row) => row.kind)).toEqual(["failed_payment", "mixed_issuer"]);
  });

  it("keeps identity, one-stroop and max-stroop boundary amounts", () => {
    const one = parsePaymentOperation(oneStroopPayment, 0);
    const max = parsePaymentOperation(maxStroopPayment, 1);
    const zero = parsePaymentOperation(zeroAmountPayment, 2);
    expect(one.status).toBe("parsed");
    expect(max.status).toBe("parsed");
    expect(zero.status).toBe("parsed");
    if (one.status === "parsed") expect(one.payment.amountStroops).toBe(1n);
    if (max.status === "parsed") expect(max.payment.amountStroops).toBe(9_223_372_036_854_775_807n);
    if (zero.status === "parsed") expect(classifyPayment(zero.payment, selectedAsset)).toBe("issuer_to_holder");
  });

  it("marks malformed and incomplete rows with field references", () => {
    const flows = classifyIssuerFlows([negativeAmountRow, badAccountRow, missingSuccessRow, missingFromRow, missingAmountRow], selectedAsset);
    expect(flows.excluded.map((row) => row.kind)).toEqual(["malformed", "malformed", "incomplete", "incomplete", "incomplete"]);
    expect(flows.excluded[0].field).toBe("amount");
    expect(flows.excluded[2].field).toBe("transaction_successful");
    expect(flows.excluded[3].field).toBe("from");
    expect(flows.excluded[4].field).toBe("amount");
  });
});
