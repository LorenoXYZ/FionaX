import { copy } from "../copy";
import type { DriftError } from "../types";

export function ValidationIssues({ error }: { error: DriftError }) {
  return (
    <div role="alert" className="space-y-2 rounded-md border border-[#ff9a8b]/75 bg-[#fff0ee] p-4">
      <p className="text-sm font-extrabold text-[#9f342d]">{copy.invalidTitle}</p>
      <p className="text-sm text-[#4e5c73]">{copy.errors[error.code]}</p>
      <p className="text-sm text-[#4e5c73]">{error.message}</p>
      <ul className="list-disc space-y-1 pl-5 text-sm text-[#9f342d]">
        {error.issues.map((issue) => (
          <li key={`${issue.path}:${issue.message}`}>
            <span className="font-mono">{issue.path}</span>: {issue.message}
          </li>
        ))}
      </ul>
    </div>
  );
}
