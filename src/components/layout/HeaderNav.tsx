"use client";

import { GitCompareArrows, TrendingDown } from "lucide-react";
import Link from "@/components/ui/AppLink";
import { usePathname } from "next/navigation";
import { i18nFor } from "@/i18n/site";
import type { Lang } from "@/lib/preferences";
import { BrandMenu, CategoryMenu } from "./HeaderMenus";

const trimSlash = (path: string) => path.replace(/\/+$/, "") || "/";
const stripEn = (path: string) => path.replace(/^\/en(?=\/|$)/, "") || "/";

export function HeaderNav({ lang }: { lang: Lang }) {
  const { t, prefix } = i18nFor(lang);
  const current = trimSlash(stripEn(usePathname()));

  return (
    <nav
      aria-label={t.nav.menu}
      className="hidden items-center gap-3.5 whitespace-nowrap xl:flex 2xl:gap-5"
    >
      <Link
        href={`${prefix}/`}
        className={`flex h-16 items-center border-b-2 px-1 text-sm font-semibold ${current === "/" ? "border-brand text-brand" : "border-transparent text-ink hover:text-brand"}`}
      >
        {t.nav.home}
      </Link>
      <CategoryMenu />
      <BrandMenu />
      <Link
        href={`${prefix}/search/?sort=drop`}
        className="flex h-16 items-center gap-1 border-b-2 border-transparent px-1 text-sm font-semibold text-danger hover:text-brand"
      >
        <TrendingDown size={15} strokeWidth={2.5} aria-hidden="true" />
        {t.nav.drops}
      </Link>
      <Link
        href={`${prefix}/sellers/`}
        className={`flex h-16 items-center border-b-2 px-1 text-sm font-semibold ${current.startsWith("/seller") ? "border-brand text-brand" : "border-transparent text-ink hover:text-brand"}`}
      >
        {t.nav.sellers}
      </Link>
      <Link
        href={`${prefix}/compare/`}
        className={`flex h-16 items-center gap-1 border-b-2 px-1 text-sm font-semibold ${current.startsWith("/compare") ? "border-brand text-brand" : "border-transparent text-ink hover:text-brand"}`}
      >
        <GitCompareArrows size={15} strokeWidth={2.5} aria-hidden="true" />
        {t.nav.compare}
      </Link>
    </nav>
  );
}
