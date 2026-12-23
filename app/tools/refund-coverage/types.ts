export type RowKind = "payment" | "refund";
export interface ExportRow {
  row: number; type: RowKind; id: string; paymentId: string; amount: bigint;
  asset: string; returnDestination: string; network: string;
}
export interface CoverageRow { payment: ExportRow; applied: bigint; remaining: bigint; refunds: ExportRow[] }
export interface UnappliedRow {
  refund: ExportRow;
  reason: "unknown_reference" | "asset_mismatch" | "destination_mismatch" | "network_mismatch" | "over_refund";
}
export interface RefundCoverageResult {
  rows: ExportRow[]; coverage: CoverageRow[]; unapplied: UnappliedRow[];
  status: "empty" | "complete" | "incomplete";
}
export type RefundCoverageErrorCode = "invalid_input" | "too_large" | "private_material";
export interface RefundCoverageError {
  code: RefundCoverageErrorCode; message: string; row?: number; field?: string;
}
