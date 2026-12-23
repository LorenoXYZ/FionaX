import { isContractId, isIssuerAddress, isTransferParty } from "@/app/tools/token-event-ledger/lib/addresses";
import {
  looksLikeAmountMap,
  isRecord,
  readAmountFromUnknown,
  readDecodedAddress,
  readDecodedString,
  readDecodedSymbol
} from "@/app/tools/token-event-ledger/lib/decoded-values";
import { describeExclusion } from "@/app/tools/token-event-ledger/lib/exclusions";
import { integerToString, parseDecimals } from "@/app/tools/token-event-ledger/lib/integer-units";
import { MAX_EVENT_ID_LENGTH } from "@/app/tools/token-event-ledger/lib/input-bounds";
import { fail } from "@/app/tools/token-event-ledger/lib/tokenEventLedger.errors";
import type {
  ExcludedEvent,
  NormalizedTransferEvent,
  TransferLayout
} from "@/app/tools/token-event-ledger/types";

const NON_TRANSFER = new Set(["mint", "burn", "clawback", "approve", "set_authorized", "set_admin"]);

export interface TransferParseResult {
  events: NormalizedTransferEvent[];
  exclusions: ExcludedEvent[];
}

function pathFor(index: number): string {
  return `events[${index}]`;
}

function readEventId(row: Record<string, unknown>, index: number): string {
  const raw = row.id ?? row.eventId ?? row.event_id;
  if (typeof raw !== "string" || !raw.trim()) {
    fail("malformed_data", `${pathFor(index)}.id must be a non-empty event ID string.`, [`${pathFor(index)}.id`]);
  }
  const id = raw.trim();
  if (id.length > MAX_EVENT_ID_LENGTH) {
    fail("too_large", `${pathFor(index)}.id exceeds ${MAX_EVENT_ID_LENGTH} characters.`, [`${pathFor(index)}.id`]);
  }
  return id;
}

function readContract(row: Record<string, unknown>, index: number): string {
  const raw = row.contractId ?? row.contract ?? row.contract_id;
  const contract = typeof raw === "string" ? raw.trim() : readDecodedAddress(raw);
  if (!contract || !isContractId(contract)) {
    fail("malformed_data", `${pathFor(index)}.contractId must be a C… contract address.`, [
      `${pathFor(index)}.contractId`
    ]);
  }
  return contract;
}

function readParty(value: unknown, path: string): string {
  const address = readDecodedAddress(value);
  if (!address || !isTransferParty(address)) {
    fail("malformed_data", `${path} must be a G, C, or M address.`, [`${path}`]);
  }
  return address;
}

function readLedger(row: Record<string, unknown>): string | null {
  const raw = row.ledger ?? row.ledgerSeq ?? row.ledger_sequence;
  if (raw === undefined || raw === null || raw === "") return null;
  if (typeof raw === "number" && Number.isInteger(raw) && raw > 0 && Number.isSafeInteger(raw)) {
    return String(raw);
  }
  if (typeof raw === "string" && /^(0|[1-9]\d*)$/.test(raw.trim()) && raw.trim() !== "0") {
    return raw.trim();
  }
  return null;
}

function readNetwork(row: Record<string, unknown>, fallback: string | null): string | null {
  const raw = row.network ?? row.networkPassphrase;
  if (typeof raw === "string" && raw.trim()) return raw.trim();
  return fallback;
}

function readIssuer(row: Record<string, unknown>, index: number): string | null {
  const raw = row.issuer ?? row.assetIssuer ?? row.asset_issuer;
  if (raw === undefined || raw === null || raw === "") return null;
  if (typeof raw !== "string" || !raw.trim() || !isIssuerAddress(raw.trim())) {
    fail("malformed_data", `${pathFor(index)}.issuer must be a G address when present.`, [`${pathFor(index)}.issuer`]);
  }
  return raw.trim();
}

function readAsset(row: Record<string, unknown>, topics: unknown[] | null): string | null {
  if (typeof row.asset === "string" && row.asset.trim()) return row.asset.trim();
  if (topics && topics.length >= 4) {
    return readDecodedString(topics[3]) ?? readDecodedSymbol(topics[3]);
  }
  return null;
}

function readDecimals(row: Record<string, unknown>, index: number, incomplete: string[]): number | null {
  const parsed = parseDecimals(row.decimals);
  if (parsed === undefined) {
    incomplete.push(`${pathFor(index)}.decimals`);
    return null;
  }
  if (parsed === null) {
    fail("malformed_data", `${pathFor(index)}.decimals must be an integer from 0 to 38.`, [
      `${pathFor(index)}.decimals`
    ]);
  }
  return parsed;
}

function topicList(row: Record<string, unknown>): unknown[] | null {
  if (Array.isArray(row.topics)) return row.topics;
  if (Array.isArray(row.topic)) return row.topic;
  return null;
}

function eventKind(row: Record<string, unknown>, topics: unknown[] | null): string | null {
  if (typeof row.type === "string" && row.type.trim() && row.type !== "contract") {
    const kind = row.type.trim().toLowerCase();
    if (kind === "system" || kind === "diagnostic") return kind;
  }
  if (typeof row.event === "string" && row.event.trim()) return row.event.trim().toLowerCase();
  if (typeof row.name === "string" && row.name.trim()) return row.name.trim().toLowerCase();
  if (topics && topics.length > 0) return readDecodedSymbol(topics[0])?.toLowerCase() ?? null;
  return null;
}

function recognizeFlat(row: Record<string, unknown>): {
  sender: unknown;
  destination: unknown;
  amount: unknown;
} | null {
  const sender = row.from ?? row.sender ?? row.source;
  const destination = row.to ?? row.destination;
  const amount = row.amount ?? row.units ?? row.rawUnits ?? row.value;
  if (sender === undefined || destination === undefined || amount === undefined) return null;
  if (Array.isArray(row.topics) || Array.isArray(row.topic)) return null;
  return { sender, destination, amount };
}

function recognizeTopics(
  row: Record<string, unknown>,
  topics: unknown[]
): { sender: unknown; destination: unknown; amount: unknown; layout: TransferLayout } | null {
  if (topics.length < 3) return null;
  const name = readDecodedSymbol(topics[0])?.toLowerCase();
  if (name !== "transfer") return null;
  const sender = topics[1];
  const destination = topics[2];
  const data = row.data ?? row.value;
  const amount = readAmountFromUnknown(data);
  if (amount === null && data === undefined) return null;
  let layout: TransferLayout = "topics-i128";
  if (topics.length >= 4) layout = "cap67";
  else if (looksLikeAmountMap(data)) layout = "topics-map";
  return { sender, destination, amount: data, layout };
}

function isUnsuccessful(row: Record<string, unknown>): boolean {
  return row.inSuccessfulContractCall === false || row.in_successful_contract_call === false;
}

export function parseTransferEvents(rows: unknown[], network: string | null): TransferParseResult {
  const events: NormalizedTransferEvent[] = [];
  const exclusions: ExcludedEvent[] = [];
  const seen = new Set<string>();

  rows.forEach((raw, index) => {
    const path = pathFor(index);
    if (!isRecord(raw)) {
      fail("malformed_data", `${path} must be an object.`, [path]);
    }
    const topics = topicList(raw);
    const kind = eventKind(raw, topics);
    const typeField = typeof raw.type === "string" ? raw.type.trim().toLowerCase() : "";

    if (typeField === "system" || typeField === "diagnostic") {
      exclusions.push(
        describeExclusion({
          sourceIndex: index,
          eventId: typeof raw.id === "string" ? raw.id : null,
          contract: typeof (raw.contractId ?? raw.contract) === "string" ? String(raw.contractId ?? raw.contract) : null,
          reason: "system_or_diagnostic",
          kind: typeField,
          path
        })
      );
      return;
    }

    if (kind && NON_TRANSFER.has(kind)) {
      exclusions.push(
        describeExclusion({
          sourceIndex: index,
          eventId: typeof raw.id === "string" ? raw.id : null,
          contract: typeof (raw.contractId ?? raw.contract) === "string" ? String(raw.contractId ?? raw.contract) : null,
          reason: "non_transfer",
          kind,
          path
        })
      );
      return;
    }

    const eventId = readEventId(raw, index);
    const contract = readContract(raw, index);

    if (isUnsuccessful(raw)) {
      exclusions.push(
        describeExclusion({
          sourceIndex: index,
          eventId,
          contract,
          reason: "unsuccessful",
          path
        })
      );
      return;
    }

    const flat = recognizeFlat(raw);
    const topicLayout = topics ? recognizeTopics(raw, topics) : null;
    const recognized = flat
      ? { sender: flat.sender, destination: flat.destination, amount: flat.amount, layout: "flat" as const }
      : topicLayout;

    if (!recognized) {
      if (kind && kind !== "transfer" && kind !== "contract") {
        fail("unsupported_variant", `${path} is not a supported transfer layout.`, [`${path}`]);
      }
      fail("malformed_data", `${path} is missing a supported transfer layout.`, [
        `${path}.from`,
        `${path}.to`,
        `${path}.amount`
      ]);
    }

    const sender = readParty(recognized.sender, `${path}.from`);
    const destination = readParty(recognized.destination, `${path}.to`);
    const amount = readAmountFromUnknown(recognized.amount);
    if (amount === null) {
      fail("malformed_data", `${path}.amount must be a non-negative integer raw-unit string.`, [`${path}.amount`]);
    }

    const incompleteFields: string[] = [];
    const decimals = readDecimals(raw, index, incompleteFields);
    if (seen.has(eventId)) {
      exclusions.push(
        describeExclusion({
          sourceIndex: index,
          eventId,
          contract,
          reason: "duplicate_event",
          path
        })
      );
      return;
    }
    seen.add(eventId);
    events.push({
      sourceIndex: index,
      eventId,
      contract,
      sender,
      destination,
      rawUnits: integerToString(amount),
      decimals,
      layout: recognized.layout,
      ledger: readLedger(raw),
      network: readNetwork(raw, network),
      issuer: readIssuer(raw, index),
      asset: readAsset(raw, topics),
      incompleteFields,
      anchorId: `token-event-${index}`
    });
  });

  return { events, exclusions };
}
