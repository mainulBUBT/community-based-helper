"use client";

import { usePathname } from "next/navigation";
import { SearchBox } from "@/components/search/SearchBox";

const trimSlash = (path: string) => path.replace(/\/+$/, "") || "/";
const stripEn = (path: string) => path.replace(/^\/en(?=\/|$)/, "") || "/";

export function HeaderSearch({ placement, examples }: { placement: "desktop" | "mobile"; examples: string[] }) {
  const current = trimSlash(stripEn(usePathname()));
  const show = !/^\/(search|category)(\/|$)/.test(current);
  if (placement === "desktop") {
    return (
      <div className="hidden w-[clamp(200px,22vw,420px)] min-w-0 shrink md:block">
        {show && <SearchBox examples={examples} />}
      </div>
    );
  }
  return show ? (
    <div className="px-4 pb-3 md:hidden">
      <SearchBox examples={examples} />
    </div>
  ) : null;
}
