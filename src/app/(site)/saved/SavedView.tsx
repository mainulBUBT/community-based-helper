"use client";

import { ArrowRight, Bookmark, GitCompareArrows, Store, Trash2, TrendingDown } from "lucide-react";
import Link from "@/components/ui/Link";
import { useMemo, useState } from "react";
import { SectionEyebrow } from "@/components/home/Shelf";
import { PriceAlertToggle } from "@/components/product/PriceAlertToggle";
import { ProductCard } from "@/components/product/ProductCard";
import { ErrorNotice } from "@/components/ui/ErrorNotice";
import { Skeleton } from "@/components/ui/Skeleton";
import { DISCOUNT_MIN_PCT } from "@/config/discounts";
import { useAsync } from "@/hooks/useAsync";
import { useCategories } from "@/hooks/useCategories";
import { useI18n } from "@/hooks/useI18n";
import { clearSaved, useSaved } from "@/hooks/useSaved";
import { listSummaries } from "@/services/catalog";
import type { ProductSummary } from "@/types/catalog";
import { discountPercent } from "@/utils/catalog";
import { formatTaka } from "@/utils/format";

type SortBy = "recent" | "cheap" | "off";

export function SavedView() {
  const i18n = useI18n();
  const { t, num, lang, prefix } = i18n;
  const { name: categoryName } = useCategories();
  const { slugs } = useSaved();
  const { data, error, loading, reload } = useAsync(listSummaries, []);
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [sortBy, setSortBy] = useState<SortBy>("recent");
  const [confirmClear, setConfirmClear] = useState(false);

  const saved = useMemo(() => {
    if (!data) return [];
    const bySlug = new Map(data.map((s) => [s.product.slug, s]));
    return slugs.map((slug) => bySlug.get(slug)).filter((s): s is ProductSummary => Boolean(s));
  }, [data, slugs]);

  const categories = useMemo(() => {
    const counts = new Map<string, number>();
    for (const s of saved) {
      counts.set(s.product.category, (counts.get(s.product.category) ?? 0) + 1);
    }
    return [...counts.entries()].map(([slug, count]) => ({ slug, count }));
  }, [saved]);

  const stats = useMemo(() => {
    let discounted = 0;
    let inStock = 0;
    let totalSaving = 0;
    for (const s of saved) {
      if (s.inStock) inStock += 1;
      if (discountPercent(s) > 0 && s.lowest && s.compareAt) {
        discounted += 1;
        totalSaving += s.compareAt - s.lowest;
      }
    }
    return { total: saved.length, discounted, inStock, totalSaving };
  }, [saved]);

  const activeCategory = categories.some((c) => c.slug === selectedCategory) ? selectedCategory : "all";

  const visible = useMemo(() => {
    const list =
      activeCategory === "all"
        ? saved
        : saved.filter((s) => s.product.category === activeCategory);
    if (sortBy === "recent") return list;
    return [...list].sort((a, b) => {
      if (sortBy === "cheap") return (a.lowest ?? Infinity) - (b.lowest ?? Infinity);
      return discountPercent(b) - discountPercent(a) || (b.drop ?? 0) - (a.drop ?? 0);
    });
  }, [activeCategory, saved, sortBy]);

  const onConfirmClear = () => {
    clearSaved({ cleared: t.saved.cleared, saveFailed: t.product.saveFailed }, lang);
    setConfirmClear(false);
    setSelectedCategory("all");
  };

  return (
    <div className="flex flex-col gap-4 md:gap-5">
      <header className="relative flex flex-col gap-4 overflow-hidden rounded-lg bg-gradient-to-br from-brand-soft/75 via-surface to-surface p-4 shadow-lift ring-1 ring-brand/15 sm:p-5 md:p-6">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage: "radial-gradient(color-mix(in srgb, var(--color-brand) 10%, transparent) 1px, transparent 1px)",
            backgroundSize: "22px 22px",
          }}
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 -right-16 size-56 rounded-full border-[30px] border-brand/[0.06]"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -top-8 -right-4 size-32 rounded-full border border-brand/[0.12]"
        />

        <div className="relative z-10 flex flex-wrap items-start justify-between gap-3">
          <div className="flex min-w-0 flex-1 flex-col gap-1.5">
            <SectionEyebrow>{t.saved.eyebrow}</SectionEyebrow>
            <h1 className="text-2xl leading-tight font-bold text-ink md:text-[28px]">{t.saved.title}</h1>
            <p className="max-w-[54ch] text-sm text-dim">
              {stats.total > 0 ? t.saved.subtitle(num(stats.total)) : t.saved.hint}
            </p>
          </div>

          {stats.total > 0 && (
            <div className="flex shrink-0 items-center gap-2">
              {confirmClear ? (
                <div className="flex items-center gap-1.5 rounded-md border border-danger/30 bg-surface p-1 shadow-soft">
                  <button
                    type="button"
                    onClick={onConfirmClear}
                    className="h-8 rounded-sm bg-danger px-3 text-xs font-bold text-white transition-opacity hover:opacity-90"
                  >
                    {t.saved.confirmClear}
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmClear(false)}
                    className="h-8 rounded-sm px-2.5 text-xs font-semibold text-dim transition-colors hover:bg-surface-2 hover:text-ink"
                  >
                    {t.saved.cancel}
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmClear(true)}
                  className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-md border border-line bg-surface/95 px-3 text-[13px] font-semibold text-dim shadow-soft transition-colors hover:border-danger/40 hover:text-danger"
                >
                  <Trash2 size={14} aria-hidden="true" />
                  <span>{t.saved.clearAll}</span>
                </button>
              )}
            </div>
          )}
        </div>

        {stats.total > 0 && (
          <div className="relative z-10 grid grid-cols-2 gap-2 md:grid-cols-4 md:gap-2.5">
            <div className="flex flex-col gap-0.5 rounded-md border border-line/80 bg-surface/90 px-3 py-2.5">
              <span className="text-lg leading-none font-bold text-ink tabular-nums sm:text-xl">
                {num(stats.total)}
              </span>
              <span className="truncate text-xs font-medium text-dim">{t.saved.statSaved}</span>
            </div>
            <div className="flex flex-col gap-0.5 rounded-md border border-line/80 bg-surface/90 px-3 py-2.5">
              <span className="text-lg leading-none font-bold text-sale tabular-nums sm:text-xl">
                {num(stats.discounted)}
              </span>
              <span className="truncate text-xs font-medium text-dim">{t.saved.statDiscount}</span>
            </div>
            <div className="flex flex-col gap-0.5 rounded-md border border-line/80 bg-surface/90 px-3 py-2.5">
              <span className="text-lg leading-none font-bold text-ok tabular-nums sm:text-xl">
                {num(stats.inStock)}
              </span>
              <span className="truncate text-xs font-medium text-dim">{t.saved.statInStock}</span>
            </div>
            <div className="flex flex-col gap-0.5 rounded-md border border-line/80 bg-surface/90 px-3 py-2.5">
              <span className="truncate text-lg leading-none font-bold text-brand-text tabular-nums sm:text-xl">
                {stats.totalSaving > 0 ? formatTaka(stats.totalSaving, lang) : formatTaka(0, lang)}
              </span>
              <span className="truncate text-xs font-medium text-dim">{t.saved.statSaving}</span>
            </div>
          </div>
        )}
      </header>

      {loading ? (
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3 lg:grid-cols-4 xl:grid-cols-5">
          {Array.from({ length: 4 }, (_, i) => (
            <Skeleton key={`skel-${i}`} className="h-[290px] rounded-sm sm:h-[320px]" />
          ))}
        </div>
      ) : error && !data ? (
        <ErrorNotice onRetry={reload} />
      ) : saved.length === 0 ? (
        <section className="flex flex-col items-center gap-5 rounded-lg border border-dashed border-line bg-surface px-4 py-10 text-center shadow-soft sm:px-6 sm:py-14">
          <span className="flex size-16 items-center justify-center rounded-full bg-brand-soft text-brand-text ring-8 ring-brand-soft/45">
            <Bookmark size={28} aria-hidden="true" />
          </span>
          <div className="flex max-w-sm flex-col gap-1.5">
            <h2 className="text-lg font-bold text-ink sm:text-xl">{t.saved.empty}</h2>
            <p className="text-sm leading-relaxed text-dim">{t.saved.hint}</p>
          </div>
          <Link
            href={`${prefix}/search/`}
            className="inline-flex h-11 items-center gap-2 rounded-md bg-brand px-5 text-sm font-bold text-brand-ink shadow-soft transition-colors hover:bg-brand-hover"
          >
            <span>{t.saved.cta}</span>
            <ArrowRight size={16} aria-hidden="true" />
          </Link>

          <div className="mt-2 grid w-full max-w-xl grid-cols-1 gap-2.5 min-[440px]:grid-cols-3">
            <Link
              href={`${prefix}/search/?sort=off&minOff=${DISCOUNT_MIN_PCT}&stock=1`}
              className="group flex items-center justify-center gap-2 rounded-md border border-line bg-surface-2/60 px-3 py-2.5 text-[13px] font-semibold text-ink transition-colors hover:border-sale/40 hover:bg-sale-soft hover:text-sale min-[440px]:flex-col min-[440px]:py-3.5"
            >
              <TrendingDown size={18} className="shrink-0 text-sale" aria-hidden="true" />
              <span>{t.saved.quickDrops}</span>
            </Link>
            <Link
              href={`${prefix}/compare/`}
              className="group flex items-center justify-center gap-2 rounded-md border border-line bg-surface-2/60 px-3 py-2.5 text-[13px] font-semibold text-ink transition-colors hover:border-brand/40 hover:bg-brand-soft hover:text-brand-text min-[440px]:flex-col min-[440px]:py-3.5"
            >
              <GitCompareArrows size={18} className="shrink-0 text-brand-text" aria-hidden="true" />
              <span>{t.saved.quickCompare}</span>
            </Link>
            <Link
              href={`${prefix}/sellers/`}
              className="group flex items-center justify-center gap-2 rounded-md border border-line bg-surface-2/60 px-3 py-2.5 text-[13px] font-semibold text-ink transition-colors hover:border-gold/45 hover:bg-gold-soft hover:text-gold-text min-[440px]:flex-col min-[440px]:py-3.5"
            >
              <Store size={18} className="shrink-0 text-gold-text" aria-hidden="true" />
              <span>{t.saved.quickSellers}</span>
            </Link>
          </div>
        </section>
      ) : (
        <>
          <PriceAlertToggle slugs={saved.map((s) => s.product.slug)} />

          <div className="flex flex-col gap-2.5 rounded-lg bg-surface p-3 shadow-soft ring-1 ring-line-soft sm:flex-row sm:items-center sm:justify-between sm:p-3.5">
            {categories.length >= 2 ? (
              <div className="no-scrollbar flex flex-nowrap items-center gap-1.5 overflow-x-auto sm:flex-wrap">
                <button
                  type="button"
                  aria-pressed={activeCategory === "all"}
                  onClick={() => setSelectedCategory("all")}
                  className={`inline-flex h-8 shrink-0 items-center gap-1 rounded-full border px-3 text-xs font-semibold whitespace-nowrap transition-colors sm:h-9 sm:px-3.5 sm:text-[13px] ${
                    activeCategory === "all"
                      ? "border-brand bg-brand text-brand-ink"
                      : "border-line bg-surface text-ink hover:border-brand/60 hover:text-brand-text"
                  }`}
                >
                  <span>{t.search.all}</span>
                  <span className={`tabular-nums ${activeCategory === "all" ? "text-brand-ink/85" : "text-dim"}`}>
                    {num(saved.length)}
                  </span>
                </button>
                {categories.map(({ slug, count }) => {
                  const active = activeCategory === slug;
                  return (
                    <button
                      key={slug}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setSelectedCategory(slug)}
                      className={`inline-flex h-8 shrink-0 items-center gap-1 rounded-full border px-3 text-xs font-semibold whitespace-nowrap transition-colors sm:h-9 sm:px-3.5 sm:text-[13px] ${
                        active
                          ? "border-brand bg-brand text-brand-ink"
                          : "border-line bg-surface text-ink hover:border-brand/60 hover:text-brand-text"
                      }`}
                    >
                      <span>{categoryName(slug)}</span>
                      <span className={`tabular-nums ${active ? "text-brand-ink/85" : "text-dim"}`}>
                        {num(count)}
                      </span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <span className="text-xs font-medium text-dim tabular-nums sm:text-[13px]">
                {t.saved.showing(num(visible.length), num(saved.length))}
              </span>
            )}

            <div className="flex shrink-0 items-center justify-between gap-2 sm:justify-end">
              {categories.length >= 2 && (
                <span className="text-xs font-medium whitespace-nowrap text-dim tabular-nums">
                  {t.saved.showing(num(visible.length), num(saved.length))}
                </span>
              )}
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortBy)}
                aria-label={t.search.sortBy}
                className="h-9 rounded-md border border-line bg-surface px-2.5 text-[13px] font-semibold text-ink outline-none focus:border-brand"
              >
                <option value="recent">{t.saved.sortRecent}</option>
                <option value="cheap">{t.saved.sortCheap}</option>
                <option value="off">{t.saved.sortOff}</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3 lg:grid-cols-4 xl:grid-cols-5">
            {visible.map((summary) => (
              <ProductCard key={summary.product.id} summary={summary} i18n={i18n} showFrom compact />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
