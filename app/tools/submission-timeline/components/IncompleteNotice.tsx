import { copy } from "@/app/tools/submission-timeline/copy";

export function IncompleteNotice({ incomplete }: { incomplete: boolean }) {
  if (!incomplete) return null;
  return (
    <p role="status" className="rounded-md border border-[#ffc3a8]/80 bg-[#fff2e9] p-3 text-sm text-[#9a513f]">
      {copy.incomplete}
    </p>
  );
}
