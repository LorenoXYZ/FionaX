import { parseCsv } from "@/app/tools/refund-coverage/lib/csv";
import { MAX_BYTES, MAX_ROWS, hasPrivateMaterial } from "@/app/tools/refund-coverage/lib/input-limits";
import type { ExportRow, RefundCoverageError } from "@/app/tools/refund-coverage/types";
import { copy } from "@/app/tools/refund-coverage/copy";
export type Validation = { ok: true; input: ExportRow[] } | { ok: false; error: RefundCoverageError };
const columns = ["type", "id", "payment_id", "amount", "asset", "return_destination", "network"];
export function validateRefundCoverageInput(raw: string): Validation {
  if (new TextEncoder().encode(raw).length > MAX_BYTES) return { ok: false, error: { code: "too_large", message: copy.validation.oversizedBytes(MAX_BYTES) } };
  if (hasPrivateMaterial(raw)) return { ok: false, error: { code: "private_material", message: copy.validation.privateMaterial } };
  try {
    const records = parseCsv(raw);
    const header = records[0];
    if (!header || header.cells.join(",") !== columns.join(",")) throw { code: "invalid_input", message: copy.validation.header(columns.join(",")), row: 1, field: "header" };
    if (records.length - 1 > MAX_ROWS) throw { code: "too_large", message: copy.validation.oversizedRows(MAX_ROWS) };
    const rows: ExportRow[] = records.slice(1).map(({ cells, row }) => {
      if (cells.length !== columns.length) throw { code: "invalid_input", message: copy.validation.fieldCount(row, columns.length, cells.length), row };
      const [type, id, paymentId, amount, asset, returnDestination, network] = cells;
      const fail = (field: string, message: string): never => { throw { code: "invalid_input", message: copy.validation.field(row, field, message), row, field }; };
      if (type !== "payment" && type !== "refund") fail("type", copy.validation.type);
      if (!/^[A-Za-z0-9._:-]{1,100}$/.test(id)) fail("id", copy.validation.id);
      if (type === "payment" && paymentId) fail("payment_id", copy.validation.paymentIdBlank);
      if (type === "refund" && !/^[A-Za-z0-9._:-]{1,100}$/.test(paymentId)) fail("payment_id", copy.validation.paymentIdRequired);
      if (!/^[1-9][0-9]{0,29}$/.test(amount)) fail("amount", copy.validation.amount);
      for (const [field, value] of [["asset", asset], ["return_destination", returnDestination], ["network", network]]) {
        if (!value || value.length > 100 || /[\x00-\x1f]/.test(value)) fail(field, copy.validation.identifier);
      }
      return { row, type, id, paymentId, amount: BigInt(amount), asset, returnDestination, network } as ExportRow;
    });
    const ids = new Map<string, number>();
    for (const row of rows) {
      const previous = ids.get(row.id);
      if (previous) throw { code: "invalid_input", message: copy.validation.duplicate(row.row, row.id, previous), row: row.row, field: "id" };
      ids.set(row.id, row.row);
    }
    return { ok: true, input: rows };
  } catch (error) {
    const issue = error as Partial<RefundCoverageError>;
    return { ok: false, error: { code: issue.code ?? "invalid_input", message: issue.message ?? copy.validation.parseFallback, row: issue.row, field: issue.field } };
  }
}
