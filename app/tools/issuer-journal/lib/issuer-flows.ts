import { sameIssuedAsset } from "@/app/tools/issuer-journal/lib/asset-identity";
import { isIssuedAsset, parsePaymentOperation } from "@/app/tools/issuer-journal/lib/payment-ops";
import type {
  ClassifiedFlow,
  ExcludedRow,
  FlowKind,
  IssuerFlowsResult,
  ParsedPayment,
  SelectedAsset
} from "@/app/tools/issuer-journal/types";

export function classifyPayment(payment: ParsedPayment, selected: SelectedAsset): FlowKind | ExcludedRow["kind"] {
  if (!isIssuedAsset(payment.asset)) return "other_asset";
  if (payment.asset.code === selected.code && payment.asset.issuer !== selected.issuer) return "mixed_issuer";
  if (!sameIssuedAsset(payment.asset, selected)) return "other_asset";
  if (payment.successful === false) return "failed_payment";
  if (payment.from === selected.issuer && payment.to === selected.issuer) return "self_transfer";
  if (payment.from === selected.issuer && payment.to !== selected.issuer) return "issuer_to_holder";
  if (payment.to === selected.issuer && payment.from !== selected.issuer) return "holder_to_issuer";
  return "peer";
}

function exclusionReason(kind: ExcludedRow["kind"], payment?: ParsedPayment): string {
  switch (kind) {
    case "failed_payment":
      return "The owning transaction failed, so this payment is excluded from journal totals.";
    case "mixed_issuer":
      return `Asset code matches but issuer ${payment && isIssuedAsset(payment.asset) ? payment.asset.issuer : "unknown"} is different from the selected issuer.`;
    case "other_asset":
      return "This payment moves a different asset than the one selected.";
    case "self_transfer":
      return "Issuer-to-issuer payments are listed but not counted as issues or redemptions.";
    default:
      return "This row was excluded from the journal.";
  }
}

/** Classify issuer-to-holder, holder-to-issuer and peer transfers for the selected asset. */
export function classifyIssuerFlows(records: unknown[], selected: SelectedAsset): IssuerFlowsResult {
  const classified: ClassifiedFlow[] = [];
  const excluded: ExcludedRow[] = [];

  records.forEach((raw, index) => {
    const parsed = parsePaymentOperation(raw, index);
    if (parsed.status === "incomplete") {
      excluded.push({ index, id: parsed.id, kind: "incomplete", field: parsed.field, reason: parsed.reason });
      return;
    }
    if (parsed.status === "malformed") {
      excluded.push({ index, id: parsed.id, kind: "malformed", field: parsed.field, reason: parsed.reason });
      return;
    }
    if (parsed.status === "unsupported") {
      excluded.push({ index, id: parsed.id, kind: "unsupported_operation", field: "type", reason: parsed.reason });
      return;
    }
    const kind = classifyPayment(parsed.payment, selected);
    if (kind === "issuer_to_holder" || kind === "holder_to_issuer" || kind === "peer") {
      classified.push({
        index,
        id: parsed.payment.id,
        type: parsed.payment.type,
        from: parsed.payment.from,
        to: parsed.payment.to,
        amountStroops: parsed.payment.amountStroops,
        kind,
        createdAt: parsed.payment.createdAt
      });
      return;
    }
    excluded.push({
      index,
      id: parsed.payment.id,
      kind,
      field: kind === "mixed_issuer" ? "asset_issuer" : kind === "failed_payment" ? "transaction_successful" : "asset_code",
      reason: exclusionReason(kind, parsed.payment)
    });
  });

  return {
    classified,
    excluded,
    issuerToHolderCount: classified.filter((row) => row.kind === "issuer_to_holder").length,
    holderToIssuerCount: classified.filter((row) => row.kind === "holder_to_issuer").length,
    peerCount: classified.filter((row) => row.kind === "peer").length
  };
}
