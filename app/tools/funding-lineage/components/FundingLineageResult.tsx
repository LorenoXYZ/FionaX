import { copy } from "../copy";
import type { FundingLineageResult as Result } from "../types";
import { CreationGraphView } from "./CreationGraphView";
import { FundingPathsView } from "./FundingPathsView";
import { LineageSummary } from "./LineageSummary";
import { RecreationNotice } from "./RecreationNotice";
import { SharedFunderNotice } from "./SharedFunderNotice";
import { ViewTabs } from "./ViewTabs";

export function FundingLineageResult({ result }: { result: Result }) {
  return (
    <div className="space-y-4">
      <p className="text-sm text-[#4e5c73]">{copy.ownerCaveat}</p>
      {result.status === "empty" ? (
        <p role="status" className="text-sm font-bold text-[#9a513f]">
          {copy.emptyResult}
        </p>
      ) : null}
      <SharedFunderNotice findings={result.sharedFunders} />
      <RecreationNotice findings={result.recreations} />
      <ViewTabs
        summary={<LineageSummary result={result} />}
        graph={<CreationGraphView graph={result.graph} />}
        paths={<FundingPathsView earliestPath={result.earliestPath} recreationPaths={result.recreationPaths} />}
      />
      <div className="sr-only">
        {result.graph.records.map((record) => (
          <span key={record.row} id={`creation-row-${record.row}`}>
            Row {record.row}
          </span>
        ))}
      </div>
    </div>
  );
}
