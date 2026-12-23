import { GitCompare } from "lucide-react";
import type { ToolManifest } from "@/lib/tool-manifest";

export const manifest: ToolManifest = {
  slug: "event-schema-drift",
  title: "Contract Event Schema Drift",
  description: "Compare decoded contract-event type signatures across two pasted ledger windows without contacting the network.",
  character: "A ledger clerk lining up two windows of decoded events and marking any shape that changed.",
  href: "/tools/event-schema-drift",
  status: "MVP",
  icon: GitCompare
};
