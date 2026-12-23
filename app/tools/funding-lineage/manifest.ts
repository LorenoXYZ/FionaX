import { GitBranch } from "lucide-react";
import type { ToolManifest } from "@/lib/tool-manifest";

export const manifest: ToolManifest = {
  slug: "funding-lineage",
  title: "Account Funding Lineage",
  description: "Trace how a selected account was funded from pasted Horizon create_account operations.",
  character: "A ledger clerk following each creation back to its funding source.",
  href: "/tools/funding-lineage",
  status: "MVP",
  icon: GitBranch
};
