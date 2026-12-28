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
      <div className="hidden w-[clamp(220px,22vw,340px)] shrink-0 md:block 2xl:w-[clamp(260px,30vw,430px)]">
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
