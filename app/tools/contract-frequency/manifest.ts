import { BarChart3 } from "lucide-react";
import type { ToolManifest } from "@/lib/tool-manifest";
import { copy } from "./copy";

export const manifest: ToolManifest = {
  slug: "contract-frequency",
  title: copy.title,
  description: copy.manifestDescription,
  character: copy.manifestCharacter,
  href: "/tools/contract-frequency",
  status: "MVP",
  icon: BarChart3
};
