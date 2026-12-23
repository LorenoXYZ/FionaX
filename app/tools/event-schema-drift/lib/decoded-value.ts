import { StrKey } from "@stellar/stellar-sdk";
import { fail } from "./eventSchemaDrift.errors";
import {
  MAX_BYTES_HEX,
  MAX_MAP_ENTRIES,
  MAX_NESTING,
  MAX_STRING_LENGTH,
  MAX_SYMBOL_LENGTH,
  MAX_VEC_ITEMS
} from "./limits";
import type { DecodedMapEntry, DecodedValue, ScalarType, ValueType } from "../types";

const SCALAR_TYPES = new Set<string>([
  "bool",
  "void",
  "u32",
  "i32",
  "u64",
  "i64",
  "u128",
  "i128",
  "u256",
  "i256",
  "timepoint",
  "duration",
  "bytes",
  "string",
  "symbol",
  "address",
  "error"
]);

const INTEGER_BOUNDS: Record<string, { min: bigint; max: bigint }> = {
  u32: { min: 0n, max: 4_294_967_295n },
  i32: { min: -2_147_483_648n, max: 2_147_483_647n },
  u64: { min: 0n, max: 18_446_744_073_709_551_615n },
  i64: { min: -9_223_372_036_854_775_808n, max: 9_223_372_036_854_775_807n },
  u128: { min: 0n, max: 340_282_366_920_938_463_463_374_607_431_768_211_455n },
  i128: {
    min: -170_141_183_460_469_231_731_687_303_715_884_105_728n,
    max: 170_141_183_460_469_231_731_687_303_715_884_105_727n
  },
  u256: { min: 0n, max: (1n << 256n) - 1n },
  i256: { min: -(1n << 255n), max: (1n << 255n) - 1n },
  timepoint: { min: 0n, max: 18_446_744_073_709_551_615n },
  duration: { min: 0n, max: 18_446_744_073_709_551_615n }
};

const INTEGER = /^-?(0|[1-9][0-9]*)$/;
const HEX = /^[0-9a-fA-F]*$/;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readInteger(type: string, value: unknown, path: string): string {
  if (typeof value === "number") {
    fail("invalid_input", `${path} must be a decimal string so the integer stays exact.`, [
      { path, message: "Use a decimal string, not a JSON number." }
    ]);
  }
  if (typeof value !== "string" || !INTEGER.test(value)) {
    fail("invalid_input", `${path} is not a decimal integer string.`, [
      { path, message: "Expected a decimal integer string." }
    ]);
  }
  const bounds = INTEGER_BOUNDS[type];
  const parsed = BigInt(value);
  if (parsed < bounds.min || parsed > bounds.max) {
    fail("invalid_input", `${path} is outside the ${type} range.`, [
      { path, message: `Value is outside the ${type} range.` }
    ]);
  }
  return parsed.toString();
}

function readScalar(type: ScalarType, value: unknown, path: string): DecodedValue {
  if (type === "void") {
    if (value !== undefined && value !== null && value !== "") {
      fail("invalid_input", `${path} must be empty for void.`, [{ path, message: "Void carries no value." }]);
    }
    return { type, value: null };
  }
  if (type === "bool") {
    if (value !== true && value !== false && value !== "true" && value !== "false") {
      fail("invalid_input", `${path} must be a boolean.`, [{ path, message: "Expected true or false." }]);
    }
    return { type, value: value === true || value === "true" };
  }
  if (type in INTEGER_BOUNDS) {
    return { type, value: readInteger(type, value, path) };
  }
  if (typeof value !== "string") {
    fail("invalid_input", `${path} must be a string.`, [{ path, message: "Expected a string value." }]);
  }
  if (type === "symbol") {
    if (value.length === 0 || value.length > MAX_SYMBOL_LENGTH || !/^[A-Za-z0-9_]+$/.test(value)) {
      fail("invalid_input", `${path} is not a bounded symbol.`, [
        { path, message: `Symbols are 1–${MAX_SYMBOL_LENGTH} letters, digits, or underscores.` }
      ]);
    }
    return { type, value };
  }
  if (type === "string") {
    if (value.length > MAX_STRING_LENGTH) {
      fail("too_large", `${path} exceeds ${MAX_STRING_LENGTH} characters.`, [
        { path, message: `Strings are limited to ${MAX_STRING_LENGTH} characters.` }
      ]);
    }
    return { type, value };
  }
  if (type === "bytes") {
    if (value.length > MAX_BYTES_HEX || value.length % 2 !== 0 || !HEX.test(value)) {
      fail("invalid_input", `${path} must be even-length hex up to ${MAX_BYTES_HEX} characters.`, [
        { path, message: "Expected bounded hexadecimal bytes." }
      ]);
    }
    return { type, value: value.toLowerCase() };
  }
  if (type === "address") {
    if (!StrKey.isValidEd25519PublicKey(value) && !StrKey.isValidContract(value)) {
      fail("invalid_input", `${path} is not a public account or contract address.`, [
        { path, message: "Expected a G… or C… address." }
      ]);
    }
    return { type, value };
  }
  if (value.length === 0 || value.length > MAX_STRING_LENGTH) {
    fail("invalid_input", `${path} is not a bounded error name.`, [
      { path, message: "Expected a short error name." }
    ]);
  }
  return { type, value };
}

function readMapEntries(raw: unknown, path: string, depth: number): DecodedMapEntry[] {
  if (!Array.isArray(raw)) {
    fail("malformed_data", `${path} map entries must be an array.`, [
      { path, message: "Expected an array of map entries." }
    ]);
  }
  if (raw.length > MAX_MAP_ENTRIES) {
    fail("too_large", `${path} has more than ${MAX_MAP_ENTRIES} map entries.`, [
      { path, message: `Maps are limited to ${MAX_MAP_ENTRIES} entries.` }
    ]);
  }
  return raw.map((entry, index) => {
    const entryPath = `${path}[${index}]`;
    if (!isRecord(entry)) {
      fail("malformed_data", `${entryPath} must be an object with key and value.`, [
        { path: entryPath, message: "Each map entry needs key and value." }
      ]);
    }
    if (!("key" in entry) || !("value" in entry)) {
      fail("malformed_data", `${entryPath} is missing key or value.`, [
        { path: entryPath, message: "Each map entry needs key and value." }
      ]);
    }
    return {
      key: readDecodedValue(entry.key, `${entryPath}.key`, depth + 1),
      value: readDecodedValue(entry.value, `${entryPath}.value`, depth + 1)
    };
  });
}

export function readDecodedValue(raw: unknown, path: string, depth: number): DecodedValue {
  if (depth > MAX_NESTING) {
    fail("too_large", `${path} exceeds ${MAX_NESTING} nested levels.`, [
      { path, message: `Nesting is limited to ${MAX_NESTING} levels.` }
    ]);
  }
  if (!isRecord(raw) || typeof raw.type !== "string") {
    fail("malformed_data", `${path} must be a decoded value object with a type.`, [
      { path, message: "Expected an object with a type field." }
    ]);
  }
  const type = raw.type as ValueType;
  if (type === "vec") {
    const items = raw.value;
    if (!Array.isArray(items)) {
      fail("malformed_data", `${path}.value must be a vector array.`, [
        { path: `${path}.value`, message: "Expected a vector array." }
      ]);
    }
    if (items.length > MAX_VEC_ITEMS) {
      fail("too_large", `${path} has more than ${MAX_VEC_ITEMS} vector items.`, [
        { path, message: `Vectors are limited to ${MAX_VEC_ITEMS} items.` }
      ]);
    }
    return {
      type: "vec",
      value: items.map((item, index) => readDecodedValue(item, `${path}.value[${index}]`, depth + 1))
    };
  }
  if (type === "map") {
    const entries = raw.entries ?? raw.value;
    return { type: "map", entries: readMapEntries(entries, `${path}.entries`, depth) };
  }
  if (!SCALAR_TYPES.has(type)) {
    fail("unsupported_variant", `${path}.type "${raw.type}" is not a supported decoded variant.`, [
      { path: `${path}.type`, message: "Unsupported decoded value type." }
    ]);
  }
  return readScalar(type, raw.value, `${path}.value`);
}
