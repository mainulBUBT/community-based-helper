"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { trackEvent } from "@/services/analytics";

export function TrackedTileLink({
  href,
  path,
  className,
  children,
}: {
  href: string;
  path: string;
  className: string;
  children: ReactNode;
}) {
  return (
    <Link href={href} onClick={() => trackEvent("seasonal-tile", path)} className={className}>
      {children}
    </Link>
  );
}
