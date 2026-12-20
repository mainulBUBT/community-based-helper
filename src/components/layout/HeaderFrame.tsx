"use client";

import type { ReactNode } from "react";
import { useHeaderHeight } from "@/hooks/useHeaderHeight";

export function HeaderFrame({ className, children }: { className: string; children: ReactNode }) {
  const ref = useHeaderHeight<HTMLElement>();
  return (
    <header ref={ref} className={className}>
      {children}
    </header>
  );
}
