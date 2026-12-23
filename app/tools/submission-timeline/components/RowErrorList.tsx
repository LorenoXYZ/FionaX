import type { FieldError } from "@/app/tools/submission-timeline/types";

export function RowErrorList({ errors }: { errors: FieldError[] }) {
  if (errors.length === 0) return null;
  return (
    <div role="alert" className="space-y-2 rounded-md border border-[#ff9a8b]/75 bg-[#fff0ee] p-3 text-sm text-[#9f342d]">
      <p className="font-bold">Fix these rows or fields</p>
      <ul className="list-disc space-y-1 pl-5">
        {errors.map((error, index) => (
          <li key={`${error.row ?? "env"}-${error.field ?? "row"}-${index}`}>
            {error.group ? `Group ${error.group}, ` : ""}
            {error.row ? `row ${error.row}` : "input"}
            {error.field ? `, field ${error.field}` : ""}: {error.message}
          </li>
        ))}
      </ul>
    </div>
  );
}
