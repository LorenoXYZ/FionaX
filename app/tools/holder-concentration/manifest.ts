import { PieChart } from "lucide-react";
import type { ToolManifest } from "@/lib/tool-manifest";

export const manifest: ToolManifest = {
  slug: "holder-concentration",
  title: "Trustline Holder Concentration",
  description: "Rank dated trustline balances for one issued asset and compute top-N shares from observed totals only.",
  character: "A careful clerk who never mixes two issuers of the same code.",
  href: "/tools/holder-concentration",
  status: "MVP",
  icon: PieChart
};
