import { validateAccountId } from "./account-id";
import { parseManageDataValue, validateDataName } from "./data-writes";
import { checkHorizonLink } from "./network-identity";
import type { DataHistoryNetwork, DataWrite, ExcludedRecord, FieldError, HistoryGap } from "../types";

export interface RecordParse {
  writes: DataWrite[];
  exclusions: ExcludedRecord[];
  errors: FieldError[];
  gaps: HistoryGap[];
}

function readToken(value: unknown): string | null {
  if (typeof value === "string" && /^[0-9]+$/.test(value)) return value;
  return null;
}

function linkHref(record: Record<string, unknown>): unknown {
  const links = record._links;
  if (!links || typeof links !== "object") return undefined;
  const self = (links as { self?: { href?: unknown } }).self;
  return self?.href;
}

export function extractRecords(document: Record<string, unknown>): { ok: true; records: unknown[] } | { ok: false; error: FieldError } {
  if (Array.isArray(document.records)) return { ok: true, records: document.records };
  const embedded = document._embedded;
  if (embedded && typeof embedded === "object" && Array.isArray((embedded as { records?: unknown }).records)) {
    return { ok: true, records: (embedded as { records: unknown[] }).records };
  }
  return { ok: false, error: { code: "invalid_input", field: "records", message: "Provide records as an array or a Horizon page with _embedded.records." } };
}

export function pageLooksTruncated(document: Record<string, unknown>): boolean {
  if (document.historyComplete === false) return true;
  const links = document._links;
  if (!links || typeof links !== "object") return false;
  const next = (links as { next?: { href?: unknown } }).next;
  return typeof next?.href === "string" && next.href.length > 0;
}

export function parseHorizonRecords(
  records: unknown[],
  accountId: string,
  name: string,
  network: DataHistoryNetwork
): RecordParse {
  const writes: DataWrite[] = [];
  const exclusions: ExcludedRecord[] = [];
  const errors: FieldError[] = [];
  const gaps: HistoryGap[] = [];

  records.forEach((raw, index) => {
    const row = index + 1;
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
      errors.push({ code: "malformed_data", field: `records[${index}]`, row, message: `Row ${row} is not an object.` });
      return;
    }
    const record = raw as Record<string, unknown>;
    const linkError = checkHorizonLink(network, linkHref(record), `records[${index}]._links.self.href`, row);
    if (linkError) errors.push(linkError);

    const type = record.type;
    if (type !== undefined && type !== "manage_data") {
      exclusions.push({ row, id: typeof record.id === "string" ? record.id : undefined, kind: "other_type", reason: `Row ${row} is ${String(type)}, not manage_data.` });
      return;
    }
    if (type === undefined) {
      gaps.push({ row, field: `records[${index}].type`, message: `Row ${row} is missing type.` });
      exclusions.push({ row, kind: "incomplete", reason: `Row ${row} is missing type.` });
      return;
    }

    const id = readToken(record.id) ?? (typeof record.id === "string" ? record.id : null);
    const pagingToken = readToken(record.paging_token ?? record.pagingToken);
    if (!id) {
      gaps.push({ row, field: `records[${index}].id`, message: `Row ${row} is missing a decimal id.` });
    }
    if (!pagingToken) {
      gaps.push({ row, field: `records[${index}].paging_token`, message: `Row ${row} is missing a decimal paging_token.` });
    }

    if (record.transaction_successful === undefined) {
      gaps.push({ row, field: `records[${index}].transaction_successful`, message: `Row ${row} is missing transaction_successful.` });
      exclusions.push({ row, id: id ?? undefined, kind: "incomplete", reason: `Row ${row} cannot be applied without transaction_successful.` });
      return;
    }
    if (record.transaction_successful !== true && record.transaction_successful !== false) {
      errors.push({ code: "malformed_data", field: `records[${index}].transaction_successful`, row, message: `Row ${row} transaction_successful must be true or false.` });
      return;
    }

    const source = record.source_account ?? record.account;
    const account = validateAccountId(source, `records[${index}].source_account`, row);
    if (!account.ok) {
      if (source === undefined) {
        gaps.push({ row, field: `records[${index}].source_account`, message: `Row ${row} is missing source_account.` });
        exclusions.push({ row, id: id ?? undefined, kind: "incomplete", reason: `Row ${row} is missing source_account.` });
        return;
      }
      errors.push(account.error);
      return;
    }

    const recordName = validateDataName(record.name, `records[${index}].name`, row);
    if (!recordName.ok) {
      if (record.name === undefined) {
        gaps.push({ row, field: `records[${index}].name`, message: `Row ${row} is missing name.` });
        exclusions.push({ row, id: id ?? undefined, kind: "incomplete", reason: `Row ${row} is missing name.` });
        return;
      }
      errors.push(recordName.error);
      return;
    }

    const parsedValue = parseManageDataValue(record.value, `records[${index}].value`, row);
    if (!parsedValue.ok) {
      if (parsedValue.incomplete) {
        gaps.push({ row, field: `records[${index}].value`, message: parsedValue.error.message });
        exclusions.push({ row, id: id ?? undefined, kind: "incomplete", reason: parsedValue.error.message });
        return;
      }
      errors.push(parsedValue.error);
      return;
    }

    if (account.accountId !== accountId) {
      exclusions.push({ row, id: id ?? undefined, kind: "other_account", reason: `Row ${row} belongs to another account.` });
      return;
    }
    if (recordName.name !== name) {
      exclusions.push({ row, id: id ?? undefined, kind: "other_name", reason: `Row ${row} writes a different data name.` });
      return;
    }
    if (record.transaction_successful === false) {
      exclusions.push({ row, id: id ?? undefined, kind: "unsuccessful", reason: `Row ${row} is from an unsuccessful transaction and is not applied.` });
      return;
    }
    if (!id || !pagingToken) {
      exclusions.push({ row, id: id ?? undefined, kind: "incomplete", reason: `Row ${row} is missing id or paging_token and cannot be ordered.` });
      return;
    }

    const hash = typeof record.transaction_hash === "string" ? record.transaction_hash : "";
    if (!hash) {
      gaps.push({ row, field: `records[${index}].transaction_hash`, message: `Row ${row} is missing transaction_hash.` });
    }

    writes.push({
      row,
      id,
      pagingToken,
      transactionHash: hash,
      accountId: account.accountId,
      name: recordName.name,
      nameBytes: recordName.nameBytes,
      successful: true,
      operation: parsedValue.operation,
      value: parsedValue.value,
      ledger: typeof record.ledger === "string" ? record.ledger : undefined,
      createdAt: typeof record.created_at === "string" ? record.created_at : undefined
    });
  });

  return { writes, exclusions, errors, gaps };
}
