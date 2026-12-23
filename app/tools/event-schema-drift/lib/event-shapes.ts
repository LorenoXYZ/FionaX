import { fail } from "./eventSchemaDrift.errors";
import { MAX_SIGNATURE_LENGTH, MAX_TOPICS } from "./limits";
import { readDecodedValue } from "./decoded-value";
import type { DecodedMap, DecodedValue, ExcludedEvent, NormalizedEvent, WindowName } from "../types";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function boundSignature(signature: string, path: string): string {
  if (signature.length > MAX_SIGNATURE_LENGTH) {
    fail("too_large", `${path} produced a signature longer than ${MAX_SIGNATURE_LENGTH} characters.`, [
      { path, message: `Signatures are limited to ${MAX_SIGNATURE_LENGTH} characters.` }
    ]);
  }
  return signature;
}

export function keyIdentity(value: DecodedValue): string {
  if (value.type === "symbol" || value.type === "string" || value.type === "error") {
    return `${value.type}:${value.value ?? ""}`;
  }
  if (value.type === "address" || value.type === "bytes") {
    return `${value.type}:${value.value ?? ""}`;
  }
  if (
    value.type === "u32" ||
    value.type === "i32" ||
    value.type === "u64" ||
    value.type === "i64" ||
    value.type === "u128" ||
    value.type === "i128" ||
    value.type === "u256" ||
    value.type === "i256" ||
    value.type === "timepoint" ||
    value.type === "duration"
  ) {
    return `${value.type}:${value.value ?? ""}`;
  }
  if (value.type === "bool") return `bool:${value.value === true ? "true" : "false"}`;
  if (value.type === "void") return "void";
  return signatureOfValue(value);
}

export function signatureOfValue(value: DecodedValue): string {
  if (value.type === "vec") {
    return `vec<${value.value.map((item) => signatureOfValue(item)).join(",")}>`;
  }
  if (value.type === "map") {
    return signatureOfMap(value);
  }
  return value.type;
}

export function signatureOfMap(map: DecodedMap): string {
  const parts = map.entries
    .map((entry) => `${keyIdentity(entry.key)}:${signatureOfValue(entry.value)}`)
    .sort((left, right) => (left < right ? -1 : left > right ? 1 : 0));
  return `map{${parts.join(",")}}`;
}

export function topicSignature(topics: DecodedValue[]): string {
  return `[${topics.map((topic) => signatureOfValue(topic)).join(",")}]`;
}

export function eventFamily(topics: DecodedValue[]): string {
  const first = topics[0];
  if (first && first.type === "symbol" && typeof first.value === "string") return first.value;
  if (topics.length === 0) return "unnamed";
  return `topics:${topicSignature(topics)}`;
}

export function eventSignature(topics: DecodedValue[], data: DecodedValue, path: string): {
  family: string;
  topicSignature: string;
  dataSignature: string;
  signature: string;
} {
  if (topics.length > MAX_TOPICS) {
    fail("too_large", `${path}.topics exceeds ${MAX_TOPICS} entries.`, [
      { path: `${path}.topics`, message: `Events accept at most ${MAX_TOPICS} topics.` }
    ]);
  }
  const family = eventFamily(topics);
  const topicsPart = topicSignature(topics);
  const dataPart = signatureOfValue(data);
  return {
    family,
    topicSignature: topicsPart,
    dataSignature: dataPart,
    signature: boundSignature(`${topicsPart}|${dataPart}`, path)
  };
}

export function deriveEventShape(event: {
  path: string;
  window: WindowName;
  row: number;
  id: string;
  ledger: string;
  contractId: string;
  topics: unknown;
  data: unknown;
}): NormalizedEvent {
  if (!Array.isArray(event.topics)) {
    fail("malformed_data", `${event.path}.topics must be an array.`, [
      { path: `${event.path}.topics`, message: "Expected a topics array." }
    ]);
  }
  const topics = event.topics.map((topic, index) =>
    readDecodedValue(topic, `${event.path}.topics[${index}]`, 1)
  );
  const data = readDecodedValue(event.data, `${event.path}.data`, 1);
  const derived = eventSignature(topics, data, event.path);
  return {
    row: event.row,
    path: event.path,
    window: event.window,
    id: event.id,
    ledger: event.ledger,
    contractId: event.contractId,
    family: derived.family,
    topics,
    data,
    signature: derived.signature,
    topicSignature: derived.topicSignature,
    dataSignature: derived.dataSignature
  };
}

export function collectShapes(events: NormalizedEvent[]): Map<string, NormalizedEvent[]> {
  const groups = new Map<string, NormalizedEvent[]>();
  for (const event of events) {
    const key = `${event.contractId}::${event.family}`;
    const list = groups.get(key) ?? [];
    list.push(event);
    groups.set(key, list);
  }
  return groups;
}

export function describeExclusion(path: string, window: WindowName, reason: string): ExcludedEvent {
  return { path, window, reason };
}

export function shapesMatch(left: DecodedValue, right: DecodedValue): boolean {
  return signatureOfValue(left) === signatureOfValue(right);
}

export function readTopicsAndData(raw: Record<string, unknown>, path: string): { topics: unknown; data: unknown } {
  if (!("topics" in raw) || !("data" in raw)) {
    fail("invalid_input", `${path} is missing topics or data.`, [
      { path, message: "Each contract event needs topics and data." }
    ]);
  }
  return { topics: raw.topics, data: raw.data };
}

export function isEventRecord(value: unknown): value is Record<string, unknown> {
  return isRecord(value);
}
