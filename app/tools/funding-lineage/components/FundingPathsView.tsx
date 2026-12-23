import { formatAccount, formatBalance, formatFlag, formatRowRef } from "../lib/format";
import type { FundingPath } from "../types";

function PathBlock({ path, heading }: { path: FundingPath; heading: string }) {
  return (
    <article className="space-y-2 rounded-md border border-[#cfe0ea] p-3">
      <h3 className="text-sm font-extrabold text-[#172033]">{heading}</h3>
      {path.flags.length > 0 ? (
        <ul className="list-disc space-y-1 pl-5 text-sm text-[#9a513f]">
          {path.flags.map((flag) => (
            <li key={flag}>
              {formatFlag(flag)}
              {flag === "missing_ancestor" && path.missingAncestor ? ` (${formatAccount(path.missingAncestor)})` : ""}
              {flag === "cycle" && path.cycleAt ? ` at ${formatAccount(path.cycleAt)}` : ""}
            </li>
          ))}
        </ul>
      ) : null}
      <ol className="space-y-2 text-sm">
        {path.steps.map((step, index) => (
          <li key={`${step.row}-${step.operationId}`}>
            <a href={`#creation-row-${step.row}`} className="font-bold text-[#146783] underline">
              {formatRowRef(step.row)}
            </a>
            {": "}
            {formatAccount(step.account)} funded by {formatAccount(step.funder)} with {formatBalance(step.startingBalanceStroops)} at {step.createdAt}.
            Transaction {step.transactionHash}.
            {index === 0 ? " This is the selected incarnation." : ""}
          </li>
        ))}
      </ol>
    </article>
  );
}

export function FundingPathsView({
  earliestPath,
  recreationPaths
}: {
  earliestPath: FundingPath | null;
  recreationPaths: FundingPath[];
}) {
  return (
    <section className="space-y-4" aria-labelledby="funding-paths-heading">
      <h2 id="funding-paths-heading" className="text-base font-extrabold text-[#172033]">
        Funding paths
      </h2>
      {earliestPath ? <PathBlock path={earliestPath} heading="Earliest supported funding path" /> : <p className="text-sm">No supported path is available.</p>}
      {recreationPaths.map((path, index) => (
        <PathBlock key={`${path.steps[0]?.row ?? index}`} path={path} heading={`Later recreation ${index + 1}`} />
      ))}
    </section>
  );
}
