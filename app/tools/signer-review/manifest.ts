import { Users } from "lucide-react";
import type { ToolManifest } from "@/lib/tool-manifest";

export const manifest: ToolManifest = {
  slug: "signer-review",
  title: "Inactive Signer Review",
  description: "Join public account signers with an observed-usage export inside a chosen time window.",
  character: "A cautious clerk who groups signer keys by last observed use and never treats missing data as permission to remove a key.",
  href: "/tools/signer-review",
  status: "MVP",
  icon: Users
};
