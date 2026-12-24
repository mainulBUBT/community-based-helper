"use client";

import { GitCompareArrows } from "lucide-react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { BrandIcon } from "@/components/ui/BrandIcon";
import { CategoryIcon } from "@/components/product/CategoryIcon";
import { i18nFor } from "@/i18n/site";
import type { Lang } from "@/lib/preferences";
import type { CategoryInfo } from "@/types/catalog";
import { categoryPath } from "@/utils/url";

const trimSlash = (path: string) => path.replace(/\/+$/, "") || "/";
const stripEn = (path: string) => path.replace(/^\/en(?=\/|$)/, "") || "/";

export function CategoryStrip({ categories, lang }: { categories: CategoryInfo[]; lang: Lang }) {
  const { t, prefix } = i18nFor(lang);
  const params = useSearchParams();
  const pathname = trimSlash(stripEn(usePathname()));
  const current = pathname === "/search" ? params.get("category") : (pathname.match(/^\/category\/([^/]+)$/)?.[1] ?? null);
  const appleActive = pathname === "/search" && params.get("brand") === "Apple";
  const stripRef = useRef<HTMLDivElement>(null);
  const [canLeft, setCanLeft] = useState(false);
  const [canRight, setCanRight] = useState(false);

  const syncFade = useCallback(() => {
    const el = stripRef.current;
    if (!el) return;
    setCanLeft(el.scrollLeft > 4);
    setCanRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    const el = stripRef.current;
    if (!el) return;
    syncFade();
    const ro = new ResizeObserver(syncFade);
    ro.observe(el);
    el.addEventListener("scroll", syncFade, { passive: true });
    const onWheel = (event: WheelEvent) => {
      if (Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;
      if (el.scrollWidth <= el.clientWidth) return;
      el.scrollLeft += event.deltaY;
      event.preventDefault();
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      ro.disconnect();
      el.removeEventListener("scroll", syncFade);
      el.removeEventListener("wheel", onWheel);
    };
  }, [syncFade]);

  const mask =
    canLeft && canRight
      ? "linear-gradient(to right, transparent, black 32px, black calc(100% - 32px), transparent)"
      : canLeft
        ? "linear-gradient(to right, transparent, black 32px, black 100%)"
        : canRight
          ? "linear-gradient(to right, black 0%, black calc(100% - 32px), transparent)"
          : undefined;

  return (
    <nav aria-label={t.home.categoryEyebrow} className="bg-bar text-bar-ink">
      <div
        ref={stripRef}
        style={mask ? { maskImage: mask, WebkitMaskImage: mask } : undefined}
        className="no-scrollbar page-container flex h-11 items-center gap-1 overflow-x-auto"
      >
        {categories.map((c) => (
          <Link
            key={c.slug}
            href={categoryPath(prefix, c.slug)}
            aria-current={current === c.slug ? "page" : undefined}
            className={`flex h-8 shrink-0 items-center gap-2 rounded-md px-3 text-sm font-semibold ${current === c.slug ? "bg-white/20" : "hover:bg-white/10"}`}
          >
            <CategoryIcon name={c.icon} size={16} />
            {lang === "en" ? c.nameEn : c.name}
          </Link>
        ))}
        <Link
          href={`${prefix}/search/?brand=Apple`}
          aria-current={appleActive ? "page" : undefined}
          className={`flex h-8 shrink-0 items-center gap-2 rounded-md px-3 text-sm font-semibold ${appleActive ? "bg-white/20" : "hover:bg-white/10"}`}
        >
          <BrandIcon brand="Apple" size={16} />
          Apple
        </Link>
        <span className="mx-2 h-5 w-px shrink-0 bg-white/25" />
        <Link
          href={`${prefix}/search/?sort=drop`}
          className="flex h-8 shrink-0 items-center rounded-md px-3 text-sm font-semibold hover:bg-white/10"
        >
          {t.nav.drops}
        </Link>
        <Link
          href={`${prefix}/sellers/`}
          className="flex h-8 shrink-0 items-center rounded-md px-3 text-sm font-semibold hover:bg-white/10"
        >
          {t.nav.sellers}
        </Link>
        <Link
          href={`${prefix}/compare/`}
          aria-current={current?.startsWith("/compare") ? "page" : undefined}
          className={`flex h-8 shrink-0 items-center gap-1.5 rounded-md px-3 text-sm font-semibold ${current?.startsWith("/compare") ? "bg-white/20" : "hover:bg-white/10"}`}
        >
          <GitCompareArrows size={16} aria-hidden="true" />
          {t.nav.compare}
        </Link>
      </div>
    </nav>
  );
}
