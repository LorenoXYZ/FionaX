import { Clock3 } from "lucide-react";
import type { ToolManifest } from "@/lib/tool-manifest";

export const manifest: ToolManifest = {
  slug: "submission-timeline",
  title: "Transaction Submission Attempt Timeline",
  description: "Explain a delayed submission from a redacted list of RPC attempts and polling responses.",
  character: "A support clerk who lines up every send and poll before naming a ledger result.",
  href: "/tools/submission-timeline",
  status: "MVP",
  icon: Clock3
};
