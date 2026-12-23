import { BookOpen } from "lucide-react";
import type { ToolManifest } from "@/lib/tool-manifest";

export const manifest: ToolManifest = {
  slug: "issuer-journal",
  title: "Asset Issuance and Redemption Journal",
  description: "Classify Horizon payments for one issued asset and journal gross issues, redemptions and net movement.",
  character: "A ledger clerk matching every issuer payment to the holders who later returned it.",
  href: "/tools/issuer-journal",
  status: "MVP",
  icon: BookOpen
};
