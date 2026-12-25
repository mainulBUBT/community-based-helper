"use client";

import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { CategoryIcon } from "@/components/product/CategoryIcon";
import { ProductIcon } from "@/components/product/ProductIcon";
import { SellerLogo } from "@/components/seller/SellerLogo";
import { Skeleton } from "@/components/ui/Skeleton";
import { useI18n } from "@/hooks/useI18n";
import { spotlightUrl } from "@/services/catalog";
import type { SpotlightCategory, SpotlightData, SpotlightItem } from "@/types/home";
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
  const tabsRef = useRef<HTMLDivElement>(null);
  const [canLeft, setCanLeft] = useState(false);
  const [canRight, setCanRight] = useState(false);

  const syncTabs = useCallback(() => {
    const el = tabsRef.current;
    if (!el) return;
    setCanLeft(el.scrollLeft > 4);
    setCanRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    const el = tabsRef.current;
    if (!el) return;
    syncTabs();
    const ro = new ResizeObserver(syncTabs);
    ro.observe(el);
    el.addEventListener("scroll", syncTabs, { passive: true });
    const onWheel = (event: WheelEvent) => {
      if (Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;
      if (el.scrollWidth <= el.clientWidth) return;
      el.scrollLeft += event.deltaY;
      event.preventDefault();
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      ro.disconnect();
      el.removeEventListener("scroll", syncTabs);
      el.removeEventListener("wheel", onWheel);
    };
  }, [syncTabs]);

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

  const select = (slug: string, el: HTMLButtonElement) => {
    setActive(slug);
    load(slug);
    const track = tabsRef.current;
    if (track) {
      const center = el.offsetLeft + el.offsetWidth / 2 - track.clientWidth / 2;
      track.scrollTo({ left: Math.max(0, center), behavior: "smooth" });
    }
  };

  const current = categories.find((c) => c.slug === active) ?? first;
  if (!current) return null;

  const items: SpotlightItem[] =
    (data[current.slug] ?? (initial?.slug === current.slug ? initial : null))?.items.slice(0, SPOTLIGHT_SIZE) ?? [];
  const busy = !items.length && loading === current.slug;

  const tabMask =
    canLeft && canRight
      ? "linear-gradient(to right, transparent, black 32px, black calc(100% - 32px), transparent)"
      : canLeft
        ? "linear-gradient(to right, transparent, black 32px, black 100%)"
        : canRight
          ? "linear-gradient(to right, black 0%, black calc(100% - 32px), transparent)"
          : undefined;

  const rankClass = (i: number) => {
    if (i === 0) return "bg-gold text-gold-ink shadow-soft";
    if (i === 1) return "bg-brand text-brand-ink shadow-soft";
    if (i === 2) return "bg-accent text-gold-ink shadow-soft";
    return "bg-surface-2 text-dim";
  };

  const cardClass = (i: number) => {
    if (i === 0) return "border-gold/60 bg-gradient-to-br from-gold-soft via-gold-soft/40 to-surface ring-1 ring-gold/30 hover:border-gold";
    if (i === 1) return "border-brand/45 bg-gradient-to-br from-brand-soft via-brand-soft/40 to-surface ring-1 ring-brand/20 hover:border-brand";
    if (i === 2) return "border-accent/45 bg-gradient-to-br from-accent-soft via-accent-soft/40 to-surface ring-1 ring-accent/20 hover:border-accent";
    return "border-line bg-surface hover:border-brand/40";
  };

  return (
    <section className="content-auto flex flex-col gap-3.5 rounded-md bg-surface p-3.5 shadow-sm ring-1 ring-line-soft sm:p-4 md:p-5">
      <div className="flex items-center justify-between gap-3 border-b border-line-soft/70 pb-2.5">
        <div className="flex min-w-0 flex-1 flex-col items-start gap-1.5">
          <SectionEyebrow>
            {t.home.spotlightEyebrow(lang === "en" ? current.nameEn : current.name)}
          </SectionEyebrow>
          <h2
            className={`leading-snug font-bold text-ink ${
              lang === "en"
                ? "text-[15.5px] tracking-[0.04em] uppercase sm:text-[17px] md:text-[19px]"
                : "text-[17px] sm:text-[19px] md:text-[22px]"
            }`}
          >
            {t.home.spotlight}
          </h2>
        </div>

        <Link
          href={categoryPath(prefix, current.slug)}
          className="inline-flex h-8 shrink-0 items-center gap-0.5 rounded-md border border-brand/25 bg-brand-soft/60 px-2.5 text-[12px] font-semibold whitespace-nowrap text-brand-text transition-colors hover:border-brand hover:bg-brand-soft sm:h-9 sm:gap-1 sm:px-3.5 sm:text-[13px]"
        >
          <span>{t.home.seeAllIn(num(current.total))}</span>
          <ChevronRight size={14} className="sm:size-[15px]" aria-hidden="true" />
        </Link>
      </div>

      <div
        ref={tabsRef}
        role="tablist"
        aria-label={t.home.spotlight}
        style={tabMask ? { maskImage: tabMask, WebkitMaskImage: tabMask } : undefined}
        className="no-scrollbar flex flex-nowrap items-center gap-1.5 overflow-x-auto scroll-smooth py-0.5 sm:gap-2"
      >
        {categories.map((c) => {
          const activeTab = c.slug === current.slug;
          return (
            <button
              key={c.slug}
              type="button"
              role="tab"
              aria-selected={activeTab}
              onClick={(e) => select(c.slug, e.currentTarget)}
              onMouseEnter={() => load(c.slug)}
              onFocus={() => load(c.slug)}
              className={`inline-flex h-8.5 shrink-0 items-center gap-1.5 rounded-full border px-3 text-[12.5px] font-semibold whitespace-nowrap transition-colors sm:h-9 sm:px-3.5 sm:text-[13px] ${
                activeTab
                  ? "border-brand bg-brand text-brand-ink"
                  : "border-line bg-surface text-ink hover:border-brand"
              }`}
            >
              <CategoryIcon name={c.icon} size={14} />
              {lang === "en" ? c.nameEn : c.name}
            </button>
          );
        })}
      </div>

      <div aria-busy={busy}>
        {items.length ? (
          <ol className="grid grid-cols-1 gap-2 sm:grid-cols-2 sm:gap-2.5 lg:grid-cols-3">
            {items.map(({ product, lowest, compareAt, sellerCount, cheapestSeller }, i) => {
              const extraShops = Math.max(0, sellerCount - 1);
              const off =
                lowest && compareAt && compareAt > lowest
                  ? Math.round(((compareAt - lowest) / compareAt) * 100)
                  : 0;
              return (
                <li key={product.slug} className="min-w-0">
                  <Link
                    href={`${prefix}/product/${product.slug}/`}
                    className={`group flex h-full min-w-0 items-center gap-2.5 rounded-sm border p-2.5 transition-[border-color,box-shadow,transform] duration-150 hover:-translate-y-px hover:shadow-lift sm:gap-3 ${cardClass(i)}`}
                  >
                    <span
                      className={`flex size-6 shrink-0 items-center justify-center rounded-sm text-[11px] leading-none font-bold tabular-nums ${rankClass(i)}`}
                    >
                      {num(i + 1)}
                    </span>

                    <div className="flex size-[68px] shrink-0 items-center justify-center overflow-hidden rounded-sm border border-line-soft bg-white p-1">
                      <ProductIcon product={product} size="fill" plain />
                    </div>

                    <div className="flex min-w-0 flex-1 flex-col gap-1">
                      <div className="flex min-w-0 items-center justify-between gap-2">
                        <span className="truncate text-[11px] leading-snug font-semibold tracking-wider text-dim uppercase">
                          {product.brand}
                        </span>
                        {off > 0 && (
                          <span className="shrink-0 rounded-xs bg-sale-soft px-1.5 py-0.5 text-[11px] leading-none font-bold text-sale ring-1 ring-sale/25 tabular-nums">
                            −{num(off)}%
                          </span>
                        )}
                      </div>
                      <span className="truncate text-[13.5px] leading-snug font-semibold text-ink transition-colors group-hover:text-brand-text">
                        {product.name}
                      </span>
                      {lowest && (
                        <span className="flex min-w-0 flex-wrap items-baseline gap-x-1.5 gap-y-0.5 pt-0.5">
                          <span className="inline-flex items-baseline gap-1">
                            {lang === "en" && (
                              <span className="text-[11px] font-medium text-dim">
                                {t.home.priceFrom}
                              </span>
                            )}
                            <span className="shrink-0 text-[15px] leading-snug font-bold tracking-tight text-ink tabular-nums">
                              {formatTaka(lowest, lang)}
                            </span>
                            {lang === "bn" && (
                              <span className="text-[11px] font-medium text-dim">
                                {t.home.priceFrom}
                              </span>
                            )}
                          </span>
                          {compareAt && compareAt > lowest && (
                            <span className="truncate text-[11.5px] text-dim line-through tabular-nums">
                              {formatTaka(compareAt, lang)}
                            </span>
                          )}
                        </span>
                      )}
                      <div className="flex min-w-0 items-center gap-1.5 pt-0.5 text-[11.5px] text-dim">
                        {cheapestSeller ? (
                          <>
                            <SellerLogo seller={cheapestSeller} size={15} />
                            <span className="min-w-0 flex-1 truncate font-medium text-dim">
                              {cheapestSeller.name}
                            </span>
                            {extraShops > 0 && (
                              <span className="shrink-0 rounded-full bg-brand-soft px-1.5 py-0.5 text-[11px] leading-none font-bold whitespace-nowrap text-brand-text ring-1 ring-brand/15 tabular-nums">
                                <span className="sm:hidden lg:inline">{t.home.moreShops(num(extraShops))}</span>
                                <span className="hidden sm:inline lg:hidden">+{num(extraShops)}</span>
                              </span>
                            )}
                          </>
                        ) : (
                          <span className="truncate rounded bg-surface-2 px-1.5 py-0.5 text-[11px] leading-none font-semibold text-dim">
                            {t.home.shopsAt(num(sellerCount))}
                          </span>
                        )}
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
              <Skeleton key={`skel-${i}`} className="h-[92px] rounded-sm" />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
