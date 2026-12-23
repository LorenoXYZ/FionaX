import { copy } from "@/app/tools/refund-coverage/copy";
export function formatAmount(amount: bigint): string { return amount.toString(); }
export function rowLabel(row: number): string { return copy.csvRow(row); }
