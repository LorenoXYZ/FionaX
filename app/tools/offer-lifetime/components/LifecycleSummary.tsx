"use client";

import type { OfferLifecycle } from "@/app/tools/offer-lifetime/types";
import { formatAssetPair, formatGroupTitle, formatRemoval } from "@/app/tools/offer-lifetime/lib/format";

interface Props {
  groups: OfferLifecycle[];
  selectedKey: string;
  onSelect: (key: string) => void;
}

export function LifecycleSummary({ groups, selectedKey, onSelect }: Props) {
  return (
    <div className="space-y-2">
      <h3 id="offer-summary-heading" className="text-sm font-bold">
        Offer summary
      </h3>
      <ul aria-labelledby="offer-summary-heading" className="grid gap-2 md:grid-cols-2">
        {groups.map((group) => {
          const selected = group.key === selectedKey;
          return (
            <li key={group.key}>
              <button
                type="button"
                aria-pressed={selected}
                onClick={() => onSelect(group.key)}
                className={`w-full rounded-md border p-3 text-left text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#146783] ${
                  selected ? "border-[#146783] bg-[#e0f6ff]" : "border-[#cfe0ea] bg-white"
                }`}
              >
                <span className="block font-bold break-all">{formatGroupTitle(group)}</span>
                <span className="mt-1 block">{formatAssetPair(group.selling, group.buying)}</span>
                <span className="mt-1 block">
                  {group.openingUnknown ? "Unknown opening" : "Known opening"} · {formatRemoval(group.removalCause)}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
