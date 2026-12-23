import type { FundingLineageError } from "../types";
import { formatRowRef } from "../lib/format";

function labelField(field: string): string {
  if (field === "json") return "JSON paste";
  if (field === "account") return "Selected account";
  if (field === "network") return "Network";
  return field;
}

export function ValidationErrors({ error }: { error: FundingLineageError }) {
  return (
    <div role="alert" className="space-y-2 rounded-md border border-[#ff9a8b]/75 bg-[#fff0ee] p-4">
      <p className="text-sm font-extrabold text-[#9f342d]">{error.message}</p>
      {error.issues.length > 0 ? (
        <ul className="list-disc space-y-1 pl-5 text-sm text-[#4e5c73]">
          {error.issues.map((issue, index) => (
            <li key={`${issue.field}-${issue.row ?? "form"}-${index}`}>
              {issue.row ? `${formatRowRef(issue.row, issue.field)}: ` : `${labelField(issue.field)}: `}
              {issue.message}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
