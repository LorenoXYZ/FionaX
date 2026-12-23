import { copy } from "@/app/tools/submission-timeline/copy";

export function ContradictionNotice({ count }: { count: number }) {
  if (count === 0) return null;
  return (
    <p role="status" className="rounded-md border border-[#ff9a8b]/75 bg-[#fff0ee] p-3 text-sm text-[#9f342d]">
      {copy.contradiction} {count} finding{count === 1 ? "" : "s"}.
    </p>
  );
}
