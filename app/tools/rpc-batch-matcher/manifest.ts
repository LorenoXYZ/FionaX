import { ListFilter } from "lucide-react";
import type { ToolManifest } from "@/lib/tool-manifest";
export const manifest: ToolManifest = {
  slug: "rpc-batch-matcher",
  title: "RPC Batch Response Matcher",
  description: "Match pasted Stellar JSON-RPC calls with out-of-order responses offline.",
  character: "Every reply should have a place to land.",
  href: "/tools/rpc-batch-matcher",
  status: "MVP",
  icon: ListFilter
};
