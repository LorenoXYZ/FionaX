import { formatRowRef } from "../lib/format";
import type { FieldError } from "../types";

export function ValidationErrorList({ errors }: { errors: FieldError[] }) {
  return (
    <div role="alert" aria-live="assertive" className="rounded-md border border-[#ff9a8b] bg-[#fff0ee] p-3">
      <p className="text-sm font-bold text-[#9f342d]">Invalid input</p>
      <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-[#9f342d]">
        {errors.map((error, index) => (
          <li key={`${error.field ?? "input"}-${index}`}>
            {formatRowRef(error.row, error.field)}: {error.message}
          </li>
        ))}
      </ul>
    </div>
  );
}
