import type { DataWrite, HistoryGap, HistoryStep, StoredValue } from "../types";

function sameBytes(left: StoredValue, right: StoredValue): boolean {
  return left.kind === "bytes" && right.kind === "bytes" && left.hex === right.hex;
}

function asPresent(value: StoredValue): StoredValue {
  return value.kind === "deleted" ? { kind: "absent" } : value;
}

function applyWrite(write: DataWrite): StoredValue {
  if (write.operation === "delete") return { kind: "absent" };
  return write.value;
}

function nextAfter(write: DataWrite): StoredValue {
  if (write.operation === "delete") return { kind: "deleted" };
  return write.value;
}

/**
 * Replay successful writes for one account and key. Each step keeps the
 * previous stored bytes and the new bytes, including zero-byte values.
 */
export function replayValueHistory(snapshot: StoredValue, writes: DataWrite[]): { steps: HistoryStep[]; finalValue: StoredValue; gaps: HistoryGap[] } {
  const steps: HistoryStep[] = [];
  const gaps: HistoryGap[] = [];
  let current: StoredValue = asPresent(snapshot);

  writes.forEach((write, index) => {
    const previous = asPresent(current);
    const absentRemoval = write.operation === "delete" && previous.kind === "absent";
    if (absentRemoval) {
      gaps.push({
        row: write.row,
        field: `records[${write.row - 1}].value`,
        message: `Row ${write.row} deletes ${write.name} while the key is already absent. A successful ledger operation cannot remove a missing key.`
      });
    }
    const next = nextAfter(write);
    const previousStep = steps[index - 1];
    steps.push({
      row: write.row,
      id: write.id,
      pagingToken: write.pagingToken,
      transactionHash: write.transactionHash,
      operation: write.operation,
      previous,
      next,
      repeated: write.operation === "set" && sameBytes(previous, write.value),
      absentRemoval,
      sameTransactionAsPrevious: Boolean(previousStep && write.transactionHash && previousStep.transactionHash === write.transactionHash),
      sourceHref: `#source-row-${write.row}`
    });
    current = applyWrite(write);
  });

  return { steps, finalValue: current, gaps };
}

export function valuesEqual(left: StoredValue, right: StoredValue): boolean {
  if (left.kind === "bytes" && right.kind === "bytes") return left.hex === right.hex;
  if ((left.kind === "absent" || left.kind === "deleted") && (right.kind === "absent" || right.kind === "deleted")) return true;
  return false;
}
