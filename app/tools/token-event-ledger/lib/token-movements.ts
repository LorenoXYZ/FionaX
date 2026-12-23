import { describeExclusion } from "@/app/tools/token-event-ledger/lib/exclusions";
import { integerToString } from "@/app/tools/token-event-ledger/lib/integer-units";
import type {
  ContractStatement,
  ExcludedEvent,
  MovementDirection,
  NormalizedTransferEvent,
  TokenMovement
} from "@/app/tools/token-event-ledger/types";

export interface MovementResult {
  statements: ContractStatement[];
  exclusions: ExcludedEvent[];
}

function signedString(value: bigint): string {
  if (value > 0n) return `+${integerToString(value)}`;
  return integerToString(value);
}

function directionFor(signed: bigint): MovementDirection {
  return signed >= 0n ? "in" : "out";
}

export function computeTokenMovements(
  events: NormalizedTransferEvent[],
  account: string,
  priorExclusions: ExcludedEvent[]
): MovementResult {
  const exclusions = [...priorExclusions];
  const grouped = new Map<string, TokenMovement[]>();
  const meta = new Map<
    string,
    { decimals: number | null; decimalsMissing: boolean; issuer: string | null; asset: string | null }
  >();
  const running = new Map<string, bigint>();
  const incoming = new Map<string, bigint>();
  const outgoing = new Map<string, bigint>();

  for (const event of events) {
    const path = `events[${event.sourceIndex}]`;
    const senderIsAccount = event.sender === account;
    const destinationIsAccount = event.destination === account;

    if (senderIsAccount && destinationIsAccount) {
      exclusions.push(
        describeExclusion({
          sourceIndex: event.sourceIndex,
          eventId: event.eventId,
          contract: event.contract,
          reason: "self_transfer",
          path
        })
      );
      continue;
    }

    if (!senderIsAccount && !destinationIsAccount) {
      exclusions.push(
        describeExclusion({
          sourceIndex: event.sourceIndex,
          eventId: event.eventId,
          contract: event.contract,
          reason: "unrelated",
          path
        })
      );
      continue;
    }

    const raw = BigInt(event.rawUnits);
    const signed = destinationIsAccount ? raw : -raw;
    const previous = running.get(event.contract) ?? 0n;
    const next = previous + signed;
    running.set(event.contract, next);

    if (signed >= 0n) {
      incoming.set(event.contract, (incoming.get(event.contract) ?? 0n) + raw);
    } else {
      outgoing.set(event.contract, (outgoing.get(event.contract) ?? 0n) + raw);
    }

    const currentMeta = meta.get(event.contract) ?? {
      decimals: event.decimals,
      decimalsMissing: event.decimals === null,
      issuer: event.issuer,
      asset: event.asset
    };
    if (event.decimals === null) currentMeta.decimalsMissing = true;
    if (currentMeta.decimals === null && event.decimals !== null) currentMeta.decimals = event.decimals;
    if (!currentMeta.issuer && event.issuer) currentMeta.issuer = event.issuer;
    if (!currentMeta.asset && event.asset) currentMeta.asset = event.asset;
    meta.set(event.contract, currentMeta);

    const movement: TokenMovement = {
      contract: event.contract,
      eventId: event.eventId,
      sourceIndex: event.sourceIndex,
      signedUnits: signedString(signed),
      rawUnits: event.rawUnits,
      direction: directionFor(signed),
      decimals: event.decimals,
      runningUnits: integerToString(next),
      anchorId: event.anchorId
    };
    const list = grouped.get(event.contract) ?? [];
    list.push(movement);
    grouped.set(event.contract, list);
  }

  const statements: ContractStatement[] = [];
  for (const [contract, movements] of grouped) {
    const info = meta.get(contract);
    statements.push({
      contract,
      decimals: info?.decimalsMissing ? null : (info?.decimals ?? null),
      decimalsMissing: info?.decimalsMissing ?? false,
      netUnits: signedString(running.get(contract) ?? 0n),
      incomingUnits: integerToString(incoming.get(contract) ?? 0n),
      outgoingUnits: integerToString(outgoing.get(contract) ?? 0n),
      issuer: info?.issuer ?? null,
      asset: info?.asset ?? null,
      movements
    });
  }

  statements.sort((left, right) => left.contract.localeCompare(right.contract));
  return { statements, exclusions };
}
