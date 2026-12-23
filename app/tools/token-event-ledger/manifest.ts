import { ScrollText } from "lucide-react";
import type { ToolManifest } from "@/lib/tool-manifest";
import { copy } from "@/app/tools/token-event-ledger/copy";

export const manifest: ToolManifest = {
  slug: "token-event-ledger",
  title: copy.title,
  description: copy.description,
  character: copy.character,
  href: "/tools/token-event-ledger",
  status: "MVP",
  icon: ScrollText
};
