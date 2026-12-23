import { History } from "lucide-react";
import type { ToolManifest } from "@/lib/tool-manifest";

export const manifest: ToolManifest = {
  slug: "offer-lifetime",
  title: "Offer Lifetime Explorer",
  description: "Rebuild each seller's offer lifecycle from ordered Horizon effects without treating every removal as a fill.",
  character: "A market historian who keeps every offer version on its own page.",
  href: "/tools/offer-lifetime",
  status: "MVP",
  icon: History
};
