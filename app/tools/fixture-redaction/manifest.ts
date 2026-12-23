import { ScanEye } from "lucide-react";
import type { ToolManifest } from "@/lib/tool-manifest";
export const manifest: ToolManifest = {
  slug: "fixture-redaction", title: "Stellar Fixture Redaction Preview",
  description: "Preview local redactions in Horizon JSON before sharing a fixture.",
  character: "A careful pass over your public example.", href: "/tools/fixture-redaction",
  status: "MVP", icon: ScanEye
};
