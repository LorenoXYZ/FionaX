import { History } from "lucide-react";
import type { ToolManifest } from "@/lib/tool-manifest";

export const manifest: ToolManifest = {
  slug: "data-history",
  title: "Account Data Change History",
  description: "Replay one manage_data key from a pasted snapshot and ordered Horizon records.",
  character: "A ledger clerk walking each data write back to the bytes it replaced.",
  href: "/tools/data-history",
  status: "MVP",
  icon: History
};
