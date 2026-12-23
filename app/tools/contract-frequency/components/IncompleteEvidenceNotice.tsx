import { StatusMessage } from "@/components/ui/StatusMessage";
import { copy } from "../copy";
import type { WalkExclusion } from "../types";
import { formatPath } from "../lib/format";

export function IncompleteEvidenceNotice({ exclusions }: { exclusions: WalkExclusion[] }) {
  return (
    <div role="status" className="space-y-3">
      <StatusMessage type="warning" title={copy.incompleteTitle} description={copy.incompleteBody} />
      <ul className="space-y-2 text-sm text-[#9a513f]">
        {exclusions.map((item, index) => (
          <li key={`${item.field}:${index}`}>
            <span className="font-bold">{copy.exclusionLabel}</span>{" "}
            <span className="font-mono">{item.field}</span>: {item.message} {copy.parentPathLabel}: {formatPath(item.parentPath)}
          </li>
        ))}
      </ul>
    </div>
  );
}
