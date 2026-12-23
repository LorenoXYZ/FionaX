import type { DataWrite, HistoryGap } from "../types";

function compareDecimal(left: string, right: string): number {
  if (left.length !== right.length) return left.length - right.length;
  return left < right ? -1 : left > right ? 1 : 0;
}

/** Mark ordering problems and missing identifiers in the supplied write list. */
export function collectHistoryGaps(writes: DataWrite[], snapshotPagingToken: string | undefined, inputOrder: DataWrite[]): HistoryGap[] {
  const gaps: HistoryGap[] = [];
  const seenIds = new Set<string>();
  const seenTokens = new Set<string>();

  for (let index = 0; index < inputOrder.length; index += 1) {
    const current = inputOrder[index];
    if (index > 0 && compareDecimal(inputOrder[index - 1].pagingToken, current.pagingToken) >= 0) {
      gaps.push({
        row: current.row,
        field: `records[${current.row - 1}].paging_token`,
        message: `Row ${current.row} is not after the previous supplied paging token.`
      });
    }
  }

  for (const write of writes) {
    if (seenIds.has(write.id)) {
      gaps.push({ row: write.row, field: `records[${write.row - 1}].id`, message: `Row ${write.row} repeats operation id ${write.id}.` });
    }
    if (seenTokens.has(write.pagingToken)) {
      gaps.push({ row: write.row, field: `records[${write.row - 1}].paging_token`, message: `Row ${write.row} repeats paging token ${write.pagingToken}.` });
    }
    seenIds.add(write.id);
    seenTokens.add(write.pagingToken);
    if (snapshotPagingToken && compareDecimal(write.pagingToken, snapshotPagingToken) <= 0) {
      gaps.push({
        row: write.row,
        field: `records[${write.row - 1}].paging_token`,
        message: `Row ${write.row} paging token ${write.pagingToken} is not after snapshot token ${snapshotPagingToken}.`
      });
    }
    if (!write.transactionHash) {
      gaps.push({ row: write.row, field: `records[${write.row - 1}].transaction_hash`, message: `Row ${write.row} has no transaction hash.` });
    }
  }

  return gaps;
}

export function sortWrites(writes: DataWrite[]): DataWrite[] {
  return [...writes].sort((left, right) => compareDecimal(left.pagingToken, right.pagingToken) || left.row - right.row);
}
