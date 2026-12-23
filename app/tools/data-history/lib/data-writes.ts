import { NAME_MAX_BYTES, VALUE_MAX_BYTES, type FieldError, type StoredValue } from "../types";

const BASE64_PATTERN = /^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/;

export function utf8ByteLength(value: string): number {
  return new TextEncoder().encode(value).length;
}

export function validateDataName(name: unknown, field: string, row?: number): { ok: true; name: string; nameBytes: number } | { ok: false; error: FieldError } {
  if (typeof name !== "string") {
    return { ok: false, error: { code: "malformed_data", field, row, message: `${field} must be a string.` } };
  }
  const nameBytes = utf8ByteLength(name);
  if (nameBytes < 1 || nameBytes > NAME_MAX_BYTES) {
    return {
      ok: false,
      error: {
        code: "malformed_data",
        field,
        row,
        message: `${field} must be 1 to ${NAME_MAX_BYTES} UTF-8 bytes; this name is ${nameBytes}.`
      }
    };
  }
  return { ok: true, name, nameBytes };
}

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

function decodeUtf8(bytes: Uint8Array): string | null {
  try {
    const text = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
    for (const char of text) {
      const code = char.codePointAt(0) ?? 0;
      if (code === 0 || code === 0x7f || (code < 0x20 && code !== 0x09 && code !== 0x0a && code !== 0x0d)) {
        return null;
      }
    }
    return text;
  } catch {
    return null;
  }
}

function storedBytes(bytes: Uint8Array): StoredValue {
  return {
    kind: "bytes",
    byteLength: bytes.length,
    base64: Buffer.from(bytes).toString("base64"),
    hex: bytesToHex(bytes),
    text: decodeUtf8(bytes)
  };
}

/**
 * Decode a manage_data value. `null` is a deletion. An empty string is a
 * zero-byte value, which is distinct from deleting the key.
 */
export function parseManageDataValue(
  raw: unknown,
  field: string,
  row?: number
): { ok: true; value: StoredValue; operation: "set" | "delete" } | { ok: false; error: FieldError; incomplete?: boolean } {
  if (raw === undefined) {
    return {
      ok: false,
      incomplete: true,
      error: { code: "invalid_input", field, row, message: `${field} is missing; deletion uses null and a zero-byte value uses "".` }
    };
  }
  if (raw === null) {
    return { ok: true, value: { kind: "deleted" }, operation: "delete" };
  }
  if (typeof raw !== "string") {
    return { ok: false, error: { code: "malformed_data", field, row, message: `${field} must be base64 text, "" or null.` } };
  }
  if (raw === "") {
    return { ok: true, value: storedBytes(new Uint8Array()), operation: "set" };
  }
  if (!BASE64_PATTERN.test(raw)) {
    return { ok: false, error: { code: "malformed_data", field, row, message: `${field} is not valid base64.` } };
  }
  let bytes: Buffer;
  try {
    bytes = Buffer.from(raw, "base64");
  } catch {
    return { ok: false, error: { code: "malformed_data", field, row, message: `${field} is not valid base64.` } };
  }
  if (Buffer.from(bytes).toString("base64") !== raw) {
    return { ok: false, error: { code: "malformed_data", field, row, message: `${field} is not canonical padded base64.` } };
  }
  if (bytes.length > VALUE_MAX_BYTES) {
    return {
      ok: false,
      error: { code: "malformed_data", field, row, message: `${field} decodes to ${bytes.length} bytes; the limit is ${VALUE_MAX_BYTES}.` }
    };
  }
  return { ok: true, value: storedBytes(bytes), operation: "set" };
}

export function parseSnapshotValue(
  snapshot: unknown
): { ok: true; value: StoredValue; pagingToken?: string } | { ok: false; errors: FieldError[] } {
  if (!snapshot || typeof snapshot !== "object" || Array.isArray(snapshot)) {
    return { ok: false, errors: [{ code: "invalid_input", field: "snapshot", message: "snapshot must be an object." }] };
  }
  const record = snapshot as Record<string, unknown>;
  const errors: FieldError[] = [];
  let pagingToken: string | undefined;
  if (record.pagingToken !== undefined || record.paging_token !== undefined) {
    const token = record.pagingToken ?? record.paging_token;
    if (typeof token !== "string" || !/^[0-9]+$/.test(token)) {
      errors.push({ code: "malformed_data", field: "snapshot.pagingToken", message: "snapshot paging token must be a decimal string." });
    } else {
      pagingToken = token;
    }
  }

  if (record.present === false || record.value === null && record.present !== true) {
    if (record.value !== undefined && record.value !== null && record.present === false) {
      errors.push({ code: "invalid_input", field: "snapshot.value", message: "An absent snapshot cannot also carry a value." });
    }
    if (errors.length) return { ok: false, errors };
    return { ok: true, value: { kind: "absent" }, pagingToken };
  }

  if (record.data && typeof record.data === "object" && !Array.isArray(record.data)) {
    return { ok: false, errors: [{ code: "invalid_input", field: "snapshot", message: "Pass the key snapshot as present/value, not a full account data map." }] };
  }

  if (record.present !== true && record.value === undefined) {
    return { ok: false, errors: [{ code: "invalid_input", field: "snapshot.present", message: "Set snapshot.present to true or false." }] };
  }

  const parsed = parseManageDataValue(record.value, "snapshot.value");
  if (!parsed.ok) return { ok: false, errors: [...errors, parsed.error] };
  if (parsed.operation === "delete") {
    if (errors.length) return { ok: false, errors };
    return { ok: true, value: { kind: "absent" }, pagingToken };
  }
  if (errors.length) return { ok: false, errors };
  return { ok: true, value: parsed.value, pagingToken };
}
