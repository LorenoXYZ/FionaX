import { StatusMessage } from "@/components/ui/StatusMessage";
import { copy } from "../copy";
import type { FrequencyError } from "../types";

export function ValidationNotice({ error }: { error: FrequencyError }) {
  return (
    <div role="alert" className="space-y-3">
      <StatusMessage type="error" title={copy.errorTitle} description={copy.errors[error.code]} />
      <ul className="list-disc space-y-1 pl-5 text-sm text-[#9f342d]">
        {error.issues.map((issue) => (
          <li key={`${issue.field}:${issue.message}`}>
            <span className="font-mono">{issue.field}</span>: {issue.message}
          </li>
        ))}
      </ul>
    </div>
  );
}
