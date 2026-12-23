import { copy } from "../copy";
import { formatIssue } from "../lib/format";
import type { FieldIssue, PaymentCalendarError } from "../types";

export function ValidationIssues({
  error,
  issues
}: {
  error?: PaymentCalendarError | null;
  issues?: FieldIssue[];
}) {
  const list = error?.issues ?? issues ?? [];
  const title = error ? copy.errors[error.code] : copy.invalid;
  return (
    <div role="alert" className="rounded-md border border-[#ff9a8b]/75 bg-[#fff0ee] p-4">
      <p className="text-sm font-extrabold text-[#9f342d]">{title}</p>
      {error?.message && error.message !== title ? (
        <p className="mt-1 text-sm text-[#4e5c73]">{error.message}</p>
      ) : null}
      {list.length > 0 ? (
        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-[#4e5c73]">
          {list.map((item, index) => (
            <li key={`${item.row ?? "export"}-${item.field ?? "value"}-${index}`}>{formatIssue(item)}</li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
