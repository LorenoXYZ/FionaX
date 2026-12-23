import { assetKey, formatAssetLabel, parseIssuedAsset, sameFullAsset } from "@/app/tools/holder-concentration/lib/asset-key";
import { detectIncompletePage } from "@/app/tools/holder-concentration/lib/envelope";
import { parseTrustlineRow } from "@/app/tools/holder-concentration/lib/row-parse";
import { looksLikeSecretField } from "@/app/tools/holder-concentration/lib/secret-scan";
import type {
  FieldIssue,
  HolderNetwork,
  NormalizedHolder,
  RankingExclusion,
  RankingSuccess,
  SnapshotEnvelope,
  SnapshotIdentity
} from "@/app/tools/holder-concentration/types";

const NETWORKS = new Set<HolderNetwork>(["testnet", "mainnet", "futurenet"]);
const SNAPSHOT_AT = /^\d{4}-\d{2}-\d{2}(?:[T ][0-9:.+-Z]+)?$/;

export function validateSnapshotIdentity(envelope: SnapshotEnvelope): { ok: true; identity: SnapshotIdentity } | { ok: false; issues: FieldIssue[] } {
  const issues: FieldIssue[] = [];

  if (typeof envelope.network !== "string" || !NETWORKS.has(envelope.network as HolderNetwork)) {
    issues.push({ field: "network", message: "network must be testnet, mainnet or futurenet." });
  }

  if (typeof envelope.snapshotAt !== "string" || !SNAPSHOT_AT.test(envelope.snapshotAt) || Number.isNaN(Date.parse(envelope.snapshotAt))) {
    issues.push({ field: "snapshotAt", message: "snapshotAt must be an ISO-8601 date or date-time." });
  }

  if (typeof envelope.asset === "object" && envelope.asset) {
    const issuer = (envelope.asset as Record<string, unknown>).asset_issuer ?? (envelope.asset as Record<string, unknown>).issuer;
    if (typeof issuer === "string" && looksLikeSecretField(issuer)) {
      issues.push({ field: "asset.asset_issuer", message: "Secret seeds are not accepted as issuers." });
    }
  }

  const asset = parseIssuedAsset(envelope.asset);
  if (!asset.ok) {
    issues.push({ field: asset.field, message: asset.message });
  }

  if (issues.length > 0 || typeof envelope.network !== "string" || typeof envelope.snapshotAt !== "string" || !asset.ok) {
    return { ok: false, issues };
  }

  return {
    ok: true,
    identity: {
      network: envelope.network as HolderNetwork,
      snapshotAt: envelope.snapshotAt,
      asset: asset.asset,
      assetKey: assetKey(asset.asset)
    }
  };
}

export function groupDistinctAccountsByFullAsset(holders: NormalizedHolder[]): Map<string, NormalizedHolder[]> {
  const groups = new Map<string, NormalizedHolder[]>();
  for (const holder of holders) {
    const bucket = groups.get(holder.assetKey) ?? [];
    if (!bucket.some((entry) => entry.accountId === holder.accountId)) {
      bucket.push(holder);
    }
    groups.set(holder.assetKey, bucket);
  }
  return groups;
}

export function rankHolders(envelope: SnapshotEnvelope): { ok: true; ranking: RankingSuccess } | { ok: false; issues: FieldIssue[] } {
  const identity = validateSnapshotIdentity(envelope);
  if (!identity.ok) return identity;

  const issues: FieldIssue[] = [];
  const parsed: NormalizedHolder[] = [];

  envelope.records.forEach((raw, index) => {
    const sourceRow = index + 1;
    const row = parseTrustlineRow(raw, sourceRow);
    if (!row.ok) {
      issues.push(...row.issues);
      return;
    }
    parsed.push(row.holder);
  });

  if (issues.length > 0) return { ok: false, issues };

  const exclusions: RankingExclusion[] = [];
  const duplicates: RankingExclusion[] = [];
  const matching: NormalizedHolder[] = [];
  const seen = new Map<string, NormalizedHolder>();

  for (const holder of parsed) {
    if (!sameFullAsset(holder.asset, identity.identity.asset)) {
      exclusions.push({
        sourceRow: holder.sourceRow,
        accountId: holder.accountId,
        assetKey: holder.assetKey,
        reason: `Row asset ${formatAssetLabel(holder.asset)} is a different full asset and is not combined with ${formatAssetLabel(identity.identity.asset)}.`
      });
      continue;
    }

    const previous = seen.get(holder.accountId);
    if (previous) {
      const conflict = previous.balanceStroops !== holder.balanceStroops;
      duplicates.push({
        sourceRow: holder.sourceRow,
        accountId: holder.accountId,
        assetKey: holder.assetKey,
        reason: conflict
          ? `Duplicate account already observed on row ${previous.sourceRow} with a different balance. The first observation is kept.`
          : `Duplicate account already observed on row ${previous.sourceRow}. The later row is not counted twice.`
      });
      continue;
    }

    seen.set(holder.accountId, holder);
    matching.push(holder);
  }

  const groups = [...groupDistinctAccountsByFullAsset(parsed).entries()].map(([key, rows]) => ({
    assetKey: key,
    accountCount: rows.length
  }));

  const paging = detectIncompletePage(envelope);

  return {
    ok: true,
    ranking: {
      identity: identity.identity,
      holders: matching,
      exclusions,
      duplicates,
      incomplete: paging.incomplete,
      incompleteReason: paging.reason,
      groups
    }
  };
}
