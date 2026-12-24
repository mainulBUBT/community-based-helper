"use client";

import { Gem, GitCompareArrows, TrendingDown } from "lucide-react";
import Link from "next/link";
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
      className="hidden items-center gap-3 whitespace-nowrap xl:flex 2xl:gap-4"
    >
      <CategoryMenu />
      <BrandMenu />
      <Link
        href={`${prefix}/search/?sort=drop`}
        className="inline-flex h-8 items-center gap-1 rounded-md bg-sale-soft px-2.5 text-[13px] font-bold text-sale ring-1 ring-sale/25 transition-colors hover:ring-sale/50"
      >
        <TrendingDown size={14} strokeWidth={2.4} aria-hidden="true" />
        {t.nav.drops}
      </Link>
      {lang === "bn" && (
        <Link
          href="/sona-rupa/"
          className={`flex h-16 items-center gap-1 border-b-2 px-1 text-[13.5px] font-semibold transition-colors ${current.startsWith("/sona-rupa") ? "border-brand text-brand-text" : "border-transparent text-ink hover:text-brand-text"}`}
        >
          <Gem size={14} strokeWidth={2.2} className="text-gold-text" aria-hidden="true" />
          {t.nav.gold}
        </Link>
      )}
      <Link
        href={`${prefix}/sellers/`}
        className={`flex h-16 items-center border-b-2 px-1 text-[13.5px] font-semibold transition-colors ${current.startsWith("/seller") ? "border-brand text-brand-text" : "border-transparent text-ink hover:text-brand-text"}`}
      >
        {t.nav.sellers}
      </Link>
      <Link
        href={`${prefix}/compare/`}
        className={`flex h-16 items-center gap-1 border-b-2 px-1 text-[13.5px] font-semibold transition-colors ${current.startsWith("/compare") ? "border-brand text-brand-text" : "border-transparent text-ink hover:text-brand-text"}`}
      >
        <GitCompareArrows size={14} strokeWidth={2.3} aria-hidden="true" />
        {t.nav.compare}
      </Link>
    </nav>
  );
}
