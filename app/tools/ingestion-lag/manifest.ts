import { Activity } from "lucide-react";
import type { ToolManifest } from "@/lib/tool-manifest";
export const manifest: ToolManifest = {
  slug: "ingestion-lag",
  title: "Horizon Ingestion Lag Timeline",
  description: "Compare pasted Horizon history ledger snapshots with supplied network tips, offline.",
  character: "A patient observer of ledger gaps.",
  href: "/tools/ingestion-lag",
  status: "MVP",
  icon: Activity
};
