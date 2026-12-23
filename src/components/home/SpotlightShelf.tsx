/* eslint-disable @next/next/no-img-element */
"use client";

import { ArrowRight, Flame } from "lucide-react";
import Link from "next/link";
import { useCallback, useRef, useState } from "react";
import { CategoryIcon } from "@/components/product/CategoryIcon";
import { ProductGlyph } from "@/components/product/ProductIcon";
import { Skeleton } from "@/components/ui/Skeleton";
import { useI18n } from "@/hooks/useI18n";
import { spotlightUrl } from "@/services/catalog";
import type { CardSummary } from "@/types/catalog";
import type { SpotlightCategory, SpotlightData } from "@/types/home";
import { formatTaka } from "@/utils/format";
import { responsiveImage } from "@/utils/image";
import { categoryPath } from "@/utils/url";

const SPOTLIGHT_SIZE = 12;
const THUMB_WIDTHS = [72, 144] as const;

function discountPct(lowest: number | null, compareAt: number | null) {
  if (!lowest || !compareAt || compareAt <= lowest) return 0;
  return Math.round(((compareAt - lowest) / compareAt) * 100);
}

function rankBadgeClass(rank: number) {
  if (rank === 1) return "bg-amber-400 text-slate-950 shadow-soft";
  if (rank === 2) return "bg-slate-200 text-slate-900 ring-1 ring-slate-300";
  if (rank === 3) return "bg-amber-700 text-white shadow-soft";
  return "text-faint";
}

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

  const currentName = lang === "en" ? current.nameEn : current.name;
  const items: CardSummary[] = (data[current.slug] ?? (initial?.slug === current.slug ? initial : null))?.items.slice(0, SPOTLIGHT_SIZE) ?? [];
  const busy = !items.length && loading === current.slug;

  return (
    <section className="content-auto overflow-hidden rounded-xl border border-line bg-surface shadow-lift">
      <div className="relative flex flex-wrap items-center justify-between gap-2 overflow-hidden bg-slate-900 bg-gradient-to-r from-slate-900 via-blue-900 to-indigo-900 px-3.5 py-2.5 text-white sm:flex-nowrap sm:gap-3 sm:px-5 sm:py-3">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -top-12 -right-8 size-36 rounded-full bg-amber-400/10"
        />
        <div className="relative flex min-w-0 items-center gap-2.5">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-amber-400 text-slate-950 shadow-soft sm:size-9">
            <Flame size={17} strokeWidth={2.3} aria-hidden="true" />
          </span>
          <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-0.5">
            <h2 className="truncate text-[15px] leading-tight font-bold tracking-tight text-white sm:text-[17px]">
              {t.home.spotlight}
            </h2>
            <span className="inline-flex shrink-0 items-center rounded-full bg-white/15 px-2 py-0.5 text-[10px] leading-none font-semibold text-white ring-1 ring-white/25">
              {currentName}
            </span>
          </div>
        </div>

        <Link
          href={categoryPath(prefix, current.slug)}
          className="relative inline-flex h-7.5 shrink-0 items-center gap-1 rounded-md bg-white px-2.5 text-[11.5px] font-bold whitespace-nowrap text-slate-900 shadow-soft transition-colors hover:bg-amber-50 sm:h-8 sm:px-3 sm:text-xs"
        >
          <span>{t.home.seeAllIn(num(current.total))}</span>
          <ArrowRight size={13} aria-hidden="true" />
        </Link>
      </div>

      <div
        role="tablist"
        aria-label={t.home.spotlight}
        className="no-scrollbar flex flex-nowrap items-center gap-1.5 overflow-x-auto border-b border-line-soft bg-surface px-3 py-2 sm:px-4"
      >
        {categories.map((c) => {
          const activeTab = c.slug === current.slug;
          return (
            <button
              key={c.slug}
              type="button"
              role="tab"
              aria-selected={activeTab}
              onClick={() => select(c.slug)}
              onMouseEnter={() => load(c.slug)}
              onFocus={() => load(c.slug)}
              className={`inline-flex h-7 shrink-0 items-center gap-1.5 rounded-full border px-2.5 text-[11.5px] font-semibold whitespace-nowrap transition-colors sm:px-3 sm:text-xs ${
                activeTab
                  ? "border-blue-900 bg-blue-900 text-white shadow-soft"
                  : "border-line bg-surface text-dim hover:border-blue-500/60 hover:text-ink"
              }`}
            >
              <CategoryIcon name={c.icon} size={13} />
              <span>{lang === "en" ? c.nameEn : c.name}</span>
            </button>
          );
        })}
      </div>

      <div aria-busy={busy} className="p-2.5 sm:p-3.5 md:p-4">
        {items.length > 0 ? (
          <ol className="grid grid-cols-1 gap-2 sm:grid-cols-2 sm:gap-2.5 lg:grid-cols-3">
            {items.map(({ product, lowest, compareAt, inStock, sellerCount }, idx) => {
              const rank = idx + 1;
              const off = discountPct(lowest, compareAt);
              const image = responsiveImage(product.images, 144, THUMB_WIDTHS, "72px");

              return (
                <li key={product.slug} className="min-w-0">
                  <Link
                    href={`${prefix}/product/${product.slug}/`}
                    className={`group flex h-full min-w-0 items-center gap-2.5 rounded-lg border p-2 transition-[background-color,border-color,box-shadow,transform] duration-150 hover:-translate-y-px hover:shadow-soft sm:gap-3 sm:p-2.5 ${
                      rank === 1
                        ? "border-gold/55 bg-gold-soft/35 hover:border-gold"
                        : "border-line bg-surface hover:border-blue-500/55 hover:bg-surface-2/30"
                    }`}
                  >
                    <span
                      className={`flex size-6 shrink-0 items-center justify-center rounded-md text-[11px] leading-none font-bold tabular-nums ${rankBadgeClass(rank)}`}
                    >
                      {num(rank)}
                    </span>

                    <div className="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-md border border-line-soft bg-white p-1.5 sm:size-[68px]">
                      {image ? (
                        <>
                          <img
                            src={image.src}
                            srcSet={image.srcset}
                            sizes={image.sizes}
                            data-fb={image.fallback}
                            width={68}
                            height={68}
                            alt={product.commodity ? product.name : `${product.brand} ${product.name}`}
                            loading="lazy"
                            decoding="async"
                            referrerPolicy="no-referrer"
                            className="size-full object-contain transition-transform duration-200 group-hover:scale-105"
                          />
                          <span
                            data-fb-fallback=""
                            style={{ display: "none" }}
                            className="flex size-8 items-center justify-center text-faint"
                          >
                            <ProductGlyph category={product.category} size={22} />
                          </span>
                        </>
                      ) : (
                        <ProductGlyph category={product.category} size={24} />
                      )}
                    </div>

                    <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate text-[10px] font-semibold tracking-wider text-dim uppercase">
                          {product.brand}
                        </span>
                        {off > 0 && (
                          <span className="shrink-0 rounded-xs bg-sale-soft px-1.5 py-0.5 text-[9.5px] leading-none font-bold text-sale tabular-nums">
                            −{num(off)}%
                          </span>
                        )}
                      </div>

                      <span className="line-clamp-2 min-h-[2.05rem] text-[12px] leading-[1.3] font-semibold text-ink transition-colors group-hover:text-brand-text sm:text-[13px]">
                        {product.name}
                      </span>

                      <div className="mt-auto flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5 pt-1">
                        <span className="flex items-baseline gap-1.5">
                          <span className="text-[13.5px] leading-none font-bold tracking-tight text-ink tabular-nums sm:text-[14.5px]">
                            {lowest ? formatTaka(lowest, lang) : t.product.noPrice}
                          </span>
                          {compareAt && lowest && compareAt > lowest && (
                            <span className="text-[10.5px] leading-tight text-dim line-through tabular-nums">
                              {formatTaka(compareAt, lang)}
                            </span>
                          )}
                        </span>

                        <span className="inline-flex items-center gap-1 text-[10.5px] whitespace-nowrap text-dim">
                          <span
                            className={`size-1.5 shrink-0 rounded-full ${inStock ? "bg-ok" : "bg-faint"}`}
                            aria-hidden="true"
                          />
                          {t.product.stores(num(sellerCount))}
                        </span>
                      </div>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ol>
        ) : (
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 sm:gap-2.5 lg:grid-cols-3">
            {Array.from({ length: SPOTLIGHT_SIZE }, (_, i) => (
              <Skeleton key={`skel-${i}`} className="h-[88px] rounded-lg" />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
