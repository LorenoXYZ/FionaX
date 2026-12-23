import { LineChart } from "lucide-react";
import type { ToolManifest } from "@/lib/tool-manifest";
import { copy } from "@/app/tools/fee-trends/copy";

export const manifest: ToolManifest = {
  slug: "fee-trends",
  title: copy.title,
  description: copy.description,
  character: copy.character,
  href: "/tools/fee-trends",
  status: "MVP",
  icon: LineChart
};
