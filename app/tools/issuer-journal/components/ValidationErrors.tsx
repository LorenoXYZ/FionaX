import type { IssuerJournalError } from "@/app/tools/issuer-journal/types";
import { formatRowReference } from "@/app/tools/issuer-journal/lib/format";
import { copy } from "@/app/tools/issuer-journal/copy";

export function ValidationErrors({ error }: { error: IssuerJournalError }) {
  return (
    <div role="alert" aria-labelledby="issuer-journal-error-title" className="rounded-md border border-[#ff9a8b]/75 bg-[#fff0ee] p-4">
      <p id="issuer-journal-error-title" className="text-sm font-extrabold text-[#9f342d]">
        {copy.errors[error.code]}
      </p>
      <p className="mt-1 text-sm text-[#4e5c73]">{error.message}</p>
      {error.fields.length > 0 ? (
        <ul className="mt-3 list-disc space-y-1 pl-5 text-sm">
          {error.fields.map((field, index) => (
            <li key={`${field.field}-${field.row ?? "form"}-${index}`}>
              {field.row !== undefined ? formatRowReference(field.row, field.field) : `Field ${field.field}`}: {field.message}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
