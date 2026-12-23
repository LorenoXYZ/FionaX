import { CalendarDays } from "lucide-react";
import type { ToolManifest } from "@/lib/tool-manifest";

export const manifest: ToolManifest = {
  slug: "payment-calendar",
  title: "Recurring Payment Calendar",
  description: "Find recurring outgoing payments in a pasted Horizon export and estimate the next UTC dates.",
  character: "A calendar clerk grouping rent, payroll, and one-off transfers by recipient and amount.",
  href: "/tools/payment-calendar",
  status: "MVP",
  icon: CalendarDays
};
