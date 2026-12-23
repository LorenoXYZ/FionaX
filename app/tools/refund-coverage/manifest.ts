import { ReceiptText } from "lucide-react";
import type { ToolManifest } from "@/lib/tool-manifest";
export const manifest: ToolManifest = {
  slug: "refund-coverage",
  title: "Refund Coverage Tracker",
  description: "Match explicit refund references and inspect exact payment coverage offline.",
  character: "Trace every refund to its original payment.",
  href: "/tools/refund-coverage",
  status: "MVP",
  icon: ReceiptText
};
