"use client";

import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { CategoryIcon } from "@/components/product/CategoryIcon";
import { ProductIcon } from "@/components/product/ProductIcon";
import { useCategories } from "@/hooks/useCategories";
import { useI18n } from "@/hooks/useI18n";
import type { ProductSummary } from "@/types/catalog";
import { byBrandCount, groupBrands } from "@/utils/brands";
import { formatTaka } from "@/utils/format";
import { categoryPath } from "@/utils/url";

const PANEL_HEIGHT = "max-h-[min(620px,calc(100dvh-7rem))]";
const SCROLL_FADE = "pointer-events-none sticky bottom-0 h-6 shrink-0 bg-gradient-to-t from-surface";
const byCount = (summaries: ProductSummary[]) => groupBrands(summaries).sort(byBrandCount);

export default function CategoryMenuPanel({
  summaries,
  close,
}: {
  summaries: ProductSummary[];
  close: () => void;
}) {
  const { t, lang, num, prefix } = useI18n();
  const { top, childrenOf, has } = useCategories();
  const [active, setActive] = useState(top[0]?.slug ?? "");
  const current = top.find((c) => c.slug === active) ?? top[0];
  if (!current) return null;

  const inCategory = summaries.filter((s) => has(current.slug, s.product));
  const brands = byCount(inCategory).slice(0, 16).map((b) => b.name);
  const popular = [...inCategory].sort((a, b) => b.product.popularity - a.product.popularity).slice(0, 4);
  const children = childrenOf(current.slug);
  const label = (c: { name: string; nameEn: string }) => (lang === "en" ? c.nameEn : c.name);
  const count = (slug: string) => summaries.filter((s) => has(slug, s.product)).length;

  return (
    <div className="grid gap-6 md:grid-cols-[230px_minmax(0,1fr)]">
      <ul className={`flex flex-col gap-0.5 overflow-y-auto overscroll-contain border-r border-line-soft pr-3 ${PANEL_HEIGHT}`}>
        {top.filter((c) => !summaries.length || count(c.slug) > 0).map((c) => (
          <li key={c.slug}>
            <Link
              href={categoryPath(prefix, c.slug)}
              onMouseEnter={() => setActive(c.slug)}
              onFocus={() => setActive(c.slug)}
              onClick={close}
              className={`flex items-center gap-3 rounded-md px-3 py-1.5 text-sm font-semibold ${c.slug === current.slug ? "bg-brand-soft text-brand-text" : "text-ink hover:bg-surface-2"}`}
            >
              <CategoryIcon name={c.icon} size={17} />
              <span className="flex-1">{label(c)}</span>
              {summaries.length > 0 && <span className="text-xs font-normal text-dim">{num(count(c.slug))}</span>}
              <ChevronRight size={15} className="text-faint" aria-hidden="true" />
            </Link>
          </li>
        ))}
        <li aria-hidden="true" className={SCROLL_FADE} />
      </ul>
      <div className={`flex min-w-0 flex-col gap-4 overflow-y-auto overscroll-contain pb-4 ${PANEL_HEIGHT}`}>
        <div className="flex items-center justify-between gap-3">
          <span className="text-lg font-bold">{label(current)}</span>
          <Link href={categoryPath(prefix, current.slug)} onClick={close} className="text-sm font-semibold text-brand hover:underline">
            {t.megaMenu.seeAll(label(current))} →
          </Link>
        </div>
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]">
          <div className="flex flex-col gap-5">
            {children.length > 0 && (
              <div className="flex flex-col gap-2">
                <span className="text-[11px] font-semibold tracking-wider text-dim uppercase">{t.megaMenu.subcategories}</span>
                <div className="flex flex-wrap gap-2">
                  {children.map((c) => (
                    <Link key={c.slug} href={categoryPath(prefix, c.slug)} onClick={close} className="rounded-full border border-line px-3 py-1.5 text-sm hover:border-brand hover:text-brand">
                      {label(c)}
                    </Link>
                  ))}
                </div>
              </div>
            )}
            <div className="flex flex-col gap-2">
              <span className="text-[11px] font-semibold tracking-wider text-dim uppercase">{t.megaMenu.brands}</span>
              <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-sm">
                {brands.map((brand) => (
                  <Link key={brand} href={`${categoryPath(prefix, current.slug)}?brand=${encodeURIComponent(brand)}`} onClick={close} className="text-ink hover:text-brand">
                    {brand}
                  </Link>
                ))}
              </div>
            </div>
          </div>
          {popular.length > 0 && (
            <div className="flex flex-col gap-2">
              <span className="text-[11px] font-semibold tracking-wider text-dim uppercase">{t.megaMenu.popular}</span>
              <ul className="grid gap-2 sm:grid-cols-2">
                {popular.map(({ product, lowest }) => (
                  <li key={product.id}>
                    <Link href={`${prefix}/product/${product.slug}/`} onClick={close} className="flex items-center gap-3 rounded-md border border-line-soft p-2 hover:border-brand">
                      <ProductIcon product={product} size="sm" plain />
                      <span className="flex min-w-0 flex-col">
                        <span className="truncate text-sm font-semibold">{product.name}</span>
                        {lowest && <span className="text-xs text-dim">{formatTaka(lowest, lang)}</span>}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
