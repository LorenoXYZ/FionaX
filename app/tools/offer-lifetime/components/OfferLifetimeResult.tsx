"use client";

import { useState } from "react";
import type { OfferLifetimeResult as Result } from "@/app/tools/offer-lifetime/types";
import { copy } from "@/app/tools/offer-lifetime/copy";
import { OfferEventsView } from "@/app/tools/offer-lifetime/components/OfferEventsView";
import { OfferVersionsView } from "@/app/tools/offer-lifetime/components/OfferVersionsView";
import { LifecycleSummary } from "@/app/tools/offer-lifetime/components/LifecycleSummary";
import { IncompleteNotice } from "@/app/tools/offer-lifetime/components/IncompleteNotice";
import { RowErrorList } from "@/app/tools/offer-lifetime/components/RowErrorList";

export function OfferLifetimeResult({ result }: { result: Result }) {
  const [selectedKey, setSelectedKey] = useState(result.groups[0]?.key ?? "");
  const selected = result.groups.find((group) => group.key === selectedKey) ?? result.groups[0];

  return (
    <section aria-label="Offer lifetime result" className="space-y-5">
      <h2 className="font-bold">Offer lifetime results</h2>
      <p role="status" className="text-sm">
        {result.groups.length} offer group{result.groups.length === 1 ? "" : "s"} from {result.events.length} indexed events.
        {result.incomplete ? " Incomplete evidence is marked." : ""}
      </p>
      <p className="text-sm text-[#68758a]">{copy.caveat}</p>
      <IncompleteNotice incomplete={result.incomplete} />
      <RowErrorList errors={result.rowErrors} />
      <LifecycleSummary groups={result.groups} selectedKey={selected?.key ?? ""} onSelect={setSelectedKey} />
      {selected ? <OfferVersionsView group={selected} /> : null}
      <OfferEventsView result={result} />
    </section>
  );
}
