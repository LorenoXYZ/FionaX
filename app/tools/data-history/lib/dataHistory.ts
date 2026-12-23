import { validateAccountId } from "./account-id";
import { DataHistoryFailure } from "./dataHistory.errors";
import { parseSnapshotValue, validateDataName } from "./data-writes";
import { collectHistoryGaps, sortWrites } from "./history-gaps";
import { extractRecords, pageLooksTruncated, parseHorizonRecords } from "./horizon-records";
import { boundRecordCount } from "./input-bounds";
import { checkHorizonLink, parseNetwork, resolvePassphrase } from "./network-identity";
import { replayValueHistory, valuesEqual } from "./value-history";
import type { DataHistoryResult, FieldError, HistoryOutcome, StoredValue } from "../types";

function expectedFinalValue(raw: unknown): { ok: true; value?: StoredValue } | { ok: false; error: FieldError } {
  if (raw === undefined) return { ok: true };
  if (!raw || typeof raw !== "object") {
    return { ok: false, error: { code: "malformed_data", field: "expectedFinal", message: "expectedFinal must be an object." } };
  }
  const parsed = parseSnapshotValue(raw);
  if (!parsed.ok) return { ok: false, error: parsed.errors[0] };
  return { ok: true, value: parsed.value };
}

export function runDataHistory(document: Record<string, unknown>): DataHistoryResult {
  const errors: FieldError[] = [];
  const network = parseNetwork(document.network);
  if (!network.ok) errors.push(network.error);
  const passphrase = network.ok ? resolvePassphrase(network.network, document.networkPassphrase) : null;
  if (passphrase && !passphrase.ok) errors.push(passphrase.error);

  const account = validateAccountId(document.accountId, "accountId");
  if (!account.ok) errors.push(account.error);
  const name = validateDataName(document.name, "name");
  if (!name.ok) errors.push(name.error);
  const snapshot = parseSnapshotValue(document.snapshot);
  if (!snapshot.ok) errors.push(...snapshot.errors);

  const extracted = extractRecords(document);
  if (!extracted.ok) errors.push(extracted.error);
  const bound = extracted.ok ? boundRecordCount(extracted.records.length) : null;
  if (bound) errors.push(bound);

  const pageLink = network.ok ? checkHorizonLink(network.network, (document._links as { self?: { href?: unknown } } | undefined)?.self?.href, "_links.self.href") : null;
  if (pageLink) errors.push(pageLink);

  const expected = expectedFinalValue(document.expectedFinal);
  if (!expected.ok) errors.push(expected.error);

  if (errors.length || !network.ok || !passphrase || !passphrase.ok || !account.ok || !name.ok || !snapshot.ok || !extracted.ok) {
    throw new DataHistoryFailure(errors);
  }

  const parsed = parseHorizonRecords(extracted.records, account.accountId, name.name, network.network);
  if (parsed.errors.length) throw new DataHistoryFailure(parsed.errors);

  const orderedInput = parsed.writes;
  const writes = sortWrites(parsed.writes);
  const replay = replayValueHistory(snapshot.value, writes);
  const gaps = [
    ...parsed.gaps,
    ...collectHistoryGaps(writes, snapshot.pagingToken, orderedInput),
    ...replay.gaps
  ];

  if (pageLooksTruncated(document)) {
    gaps.push({ field: "historyComplete", message: "The supplied page is truncated or marked incomplete, so later changes may be missing." });
  }

  if (expected.ok && expected.value && !valuesEqual(replay.finalValue, expected.value)) {
    gaps.push({ field: "expectedFinal", message: "The reconstructed final value does not match expectedFinal." });
  }

  let outcome: HistoryOutcome = "reconstructed";
  if (gaps.length) outcome = "incomplete";
  else if (replay.steps.length === 0) outcome = "empty";

  return {
    network: network.network,
    networkPassphrase: passphrase.passphrase,
    accountId: account.accountId,
    name: name.name,
    nameBytes: name.nameBytes,
    snapshot: snapshot.value,
    snapshotPagingToken: snapshot.pagingToken,
    writes,
    exclusions: parsed.exclusions,
    steps: replay.steps,
    finalValue: replay.finalValue,
    gaps,
    outcome
  };
}
