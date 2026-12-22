"use client";

import Link from "@/components/ui/AppLink";
import { useCallback, useRef, useState } from "react";
import { CategoryIcon } from "@/components/product/CategoryIcon";
import { ProductIcon } from "@/components/product/ProductIcon";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Skeleton } from "@/components/ui/Skeleton";
import { useI18n } from "@/hooks/useI18n";
import { spotlightUrl } from "@/services/catalog";
import type { CardSummary } from "@/types/catalog";
import type { SpotlightCategory, SpotlightData } from "@/types/home";
import { formatTaka } from "@/utils/format";
import { categoryPath } from "@/utils/url";
import { SectionEyebrow } from "./Shelf";

const SPOTLIGHT_SIZE = 12;

export function SpotlightShelf({
  categories,
  initial,
}: {
  categories: SpotlightCategory[];
  initial: SpotlightData | null;
}) {
  const { t, num, lang, prefix } = useI18n();
  const first = categories[0];
  const [active, setActive] = useState(first?.slug ?? "");
  const [data, setData] = useState<Record<string, SpotlightData>>(() =>
    initial ? { [initial.slug]: initial } : {},
  );
  const [loading, setLoading] = useState<string | null>(null);
  const loaded = useRef(new Set(initial ? [initial.slug] : []));
  const pending = useRef(new Set<string>());

  const load = useCallback((slug: string) => {
    if (!slug || loaded.current.has(slug) || pending.current.has(slug)) return;
    pending.current.add(slug);
    setLoading(slug);
    fetch(spotlightUrl(slug))
      .then((response) => {
        if (!response.ok) throw new Error(`spotlight ${slug}: ${response.status}`);
        return response.json() as Promise<SpotlightData>;
      })
      .then((result) => {
        loaded.current.add(slug);
        setData((prev) => ({ ...prev, [slug]: result }));
      })
      .catch(() => {})
      .finally(() => {
        pending.current.delete(slug);
        setLoading((current) => (current === slug ? null : current));
      });
  }, []);

  const select = (slug: string) => {
    setActive(slug);
    load(slug);
  };

  const current = categories.find((c) => c.slug === active) ?? first;
  if (!current) return null;

  const items: CardSummary[] = (data[current.slug] ?? (initial?.slug === current.slug ? initial : null))?.items ?? [];
  const busy = !items.length && loading === current.slug;

  return (
    <section className="content-auto flex flex-col gap-5 rounded-md bg-surface p-4 shadow-sm ring-1 ring-line-soft md:p-6">
      <div className="flex flex-col gap-3">
        <SectionEyebrow>
          {t.home.spotlightEyebrow(lang === "en" ? current.nameEn : current.name)}
        </SectionEyebrow>
        <SectionHeader
          title={t.home.spotlight}
          subtitle={t.home.spotlightSub}
          href={categoryPath(prefix, current.slug)}
          linkLabel={t.home.seeAllIn(num(current.total))}
        />
      </div>
      <div className="grid grid-cols-3 gap-2 md:flex md:flex-wrap">
        {categories.map((c) => (
          <button
            key={c.slug}
            type="button"
            aria-pressed={c.slug === current.slug}
            onClick={() => select(c.slug)}
            onMouseEnter={() => load(c.slug)}
            onFocus={() => load(c.slug)}
            className={`flex h-9 min-w-0 items-center justify-center gap-1.5 rounded-full border px-2 text-[13px] font-semibold transition-colors md:gap-2 md:px-4 md:text-sm ${c.slug === current.slug ? "border-brand bg-brand text-brand-ink" : "border-line bg-surface hover:border-brand"}`}
          >
            <CategoryIcon name={c.icon} size={15} />
            {lang === "en" ? c.nameEn : c.name}
          </button>
        ))}
      </div>
      <ol aria-busy={busy} className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6">
        {items.length
          ? items.map(({ product, lowest, sellerCount }, i) => (
              <li key={product.slug}>
                <Link
                  href={`${prefix}/product/${product.slug}/`}
                  className="group flex h-full flex-col gap-3 rounded-sm border border-line bg-surface p-3 shadow-sm transition-[border-color,box-shadow,transform] hover:-translate-y-0.5 hover:border-brand/30 hover:shadow-lift"
                >
                  <div className="flex items-start justify-between">
                    <span
                      className={`text-xl leading-none font-bold ${i === 0 ? "text-gold" : "text-faint"}`}
                    >
                      #{num(i + 1)}
                    </span>
                    <span className="rounded bg-surface-2 px-1.5 py-0.5 text-[11px] font-semibold text-dim">
                      {t.home.shopsAt(num(sellerCount))}
                    </span>
                  </div>
                  <div className="flex aspect-square items-center justify-center">
                    <ProductIcon product={product} size="fill" plain />
                  </div>
                  <div className="flex flex-1 flex-col gap-1">
                    <span className="text-[11px] font-semibold tracking-wider text-dim uppercase">
                      {product.brand}
                    </span>
                    <span className="line-clamp-2 text-sm font-semibold group-hover:text-brand">
                      {product.name}
                    </span>
                  </div>
                  {lowest && (
                    <span className="flex flex-col">
                      <span className="text-[11px] text-dim">
                        {t.home.bestPrice}
                      </span>
                      <span className="text-base font-bold tracking-tight">
                        {formatTaka(lowest, lang)}
                      </span>
                    </span>
                  )}
                </Link>
              </li>
            ))
          : Array.from({ length: SPOTLIGHT_SIZE }, (_, i) => (
              <li key={`skeleton-${i}`}>
                <Skeleton className="h-full min-h-64" />
              </li>
            ))}
      </ol>
    </section>
  );
}
