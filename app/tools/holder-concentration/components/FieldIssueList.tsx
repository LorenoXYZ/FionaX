import type { FieldIssue } from "@/app/tools/holder-concentration/types";

export function FieldIssueList({ issues }: { issues: FieldIssue[] }) {
  if (issues.length === 0) return null;
  return (
    <ul className="list-disc space-y-1 pl-5 text-sm text-[#9f342d]" aria-label="Validation issues">
      {issues.map((issue, index) => (
        <li key={`${issue.field}-${index}`}>
          <span className="font-bold">{issue.row ? `Row ${issue.row}, ` : ""}{issue.field}</span>
          {": "}
          {issue.message}
        </li>
      ))}
    </ul>
  );
}
