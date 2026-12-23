import { StrKey } from "@stellar/stellar-sdk";
import { parseAmountToStroops } from "@/app/tools/holder-concentration/lib/amount";
import { assetKey, parseRowAsset } from "@/app/tools/holder-concentration/lib/asset-key";
import { looksLikeSecretField } from "@/app/tools/holder-concentration/lib/secret-scan";
import type { FieldIssue, NormalizedHolder } from "@/app/tools/holder-concentration/types";

function readAccount(row: Record<string, unknown>): unknown {
  return row.account_id ?? row.account;
}

export function parseTrustlineRow(raw: unknown, sourceRow: number): { ok: true; holder: NormalizedHolder } | { ok: false; issues: FieldIssue[] } {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return { ok: false, issues: [{ field: `records[${sourceRow}]`, row: sourceRow, message: "Each trustline row must be an object." }] };
  }

  const row = raw as Record<string, unknown>;
  const issues: FieldIssue[] = [];
  const accountRaw = readAccount(row);

  if (typeof accountRaw !== "string" || !accountRaw.trim()) {
    issues.push({ field: `records[${sourceRow}].account_id`, row: sourceRow, message: "account_id must be a public G account ID." });
  } else if (looksLikeSecretField(accountRaw)) {
    issues.push({ field: `records[${sourceRow}].account_id`, row: sourceRow, message: "Secret seeds are not accepted as account IDs." });
  } else if (!StrKey.isValidEd25519PublicKey(accountRaw)) {
    issues.push({ field: `records[${sourceRow}].account_id`, row: sourceRow, message: "account_id failed Stellar public-key validation." });
  }

  const asset = parseRowAsset(row, sourceRow);
  if (!asset.ok) {
    issues.push({ field: asset.field, row: sourceRow, message: asset.message });
  }

  const amount = parseAmountToStroops(row.balance);
  if (!amount.ok) {
    issues.push({ field: `records[${sourceRow}].balance`, row: sourceRow, message: amount.message });
  }

  if (issues.length > 0 || typeof accountRaw !== "string" || !asset.ok || !amount.ok) {
    return { ok: false, issues };
  }

  return {
    ok: true,
    holder: {
      accountId: accountRaw,
      asset: asset.asset,
      assetKey: assetKey(asset.asset),
      balanceStroops: amount.stroops,
      originalBalance: row.balance as string,
      sourceRow
    }
  };
}
