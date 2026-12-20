"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { trackView } from "@/services/analytics";

export function AnalyticsTracker() {
  const pathname = usePathname();
  useEffect(() => trackView(pathname), [pathname]);
  return null;
}
