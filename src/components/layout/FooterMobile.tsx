"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

export function FooterMobile({ label, children }: { label: string; children: ReactNode }) {
  const pathname = usePathname();
  // পণ্যের পাতায় নিচে "কেনার" বার থাকে (bottom 4rem), তাই মোবাইল স্ট্রিপ আরও উপরে
  const lifted = /\/product\//.test(pathname);
  return (
    <nav
      aria-label={label}
      className={`border-t border-line-soft bg-surface md:hidden ${lifted ? "pb-[calc(8.5rem+env(safe-area-inset-bottom))]" : "pb-[calc(5rem+env(safe-area-inset-bottom))]"}`}
    >
      <div className="page-container flex flex-col gap-2.5 py-3">
        {children}
      </div>
    </nav>
  );
}
