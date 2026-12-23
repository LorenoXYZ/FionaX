import { formatAsset, formatNetwork } from "@/app/tools/holder-concentration/lib/format";
import type { SnapshotIdentity as Identity } from "@/app/tools/holder-concentration/types";

export function SnapshotIdentity({ identity }: { identity: Identity }) {
  return (
    <dl className="grid gap-2 text-sm sm:grid-cols-3">
      <div>
        <dt className="font-bold text-[#172033]">Network</dt>
        <dd>{formatNetwork(identity.network)}</dd>
      </div>
      <div>
        <dt className="font-bold text-[#172033]">Snapshot</dt>
        <dd>{identity.snapshotAt}</dd>
      </div>
      <div className="min-w-0">
        <dt className="font-bold text-[#172033]">Asset</dt>
        <dd className="break-all">{formatAsset(identity.asset)}</dd>
      </div>
    </dl>
  );
}
