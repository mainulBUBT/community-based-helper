"use client";

import { ChevronRight, SearchX, SlidersHorizontal, X } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState, type ReactNode } from "react";
import { SubmitPriceDialog } from "@/components/forms/SubmitPriceDialog";
import { startNavProgress } from "@/components/layout/NavProgress";
import { PageBanner } from "@/components/layout/PageBanner";
import { ProductCard } from "@/components/product/ProductCard";
import { BrandRow } from "@/components/search/BrandRow";
import { FilterPanel, type Facets, type Filters } from "@/components/search/FilterPanel";
import { SearchBox } from "@/components/search/SearchBox";
import { EmptyState } from "@/components/ui/EmptyState";
import { Pagination, paginate } from "@/components/ui/Pagination";
import { ErrorNotice } from "@/components/ui/ErrorNotice";
import { ShareButton } from "@/components/ui/ShareButton";
import { Skeleton } from "@/components/ui/Skeleton";
import { useAsync } from "@/hooks/useAsync";
import { useCategories } from "@/hooks/useCategories";
import { useI18n } from "@/hooks/useI18n";
import { trackView } from "@/services/analytics";
import { listSummaries } from "@/services/catalog";
import { AXES, type Axis, type ProductSummary } from "@/types/catalog";
import { byBrandCount, groupBrands } from "@/utils/brands";
import { byStock, discountPercent } from "@/utils/catalog";
import { hasTypo, rankProducts, suggestQueries } from "@/utils/search";
import { formatTaka } from "@/utils/format";
import { brandSlug, categoryPath } from "@/utils/url";
import { sortAxisValues } from "@/utils/variants";

const SORTS = ["popular", "cheap", "expensive", "drop", "off"] as const;
const PAGE_SIZE = 30;
type Sort = (typeof SORTS)[number];

const list = (value: string | null) => (value ? value.split(",").filter(Boolean) : []);
const num = (value: string | null) => (value && Number(value) > 0 ? Number(value) : null);

const COMPARE: Record<Sort, (a: ProductSummary, b: ProductSummary) => number> = {
  popular: (a, b) => b.product.popularity - a.product.popularity,
  cheap: (a, b) => (a.lowest ?? Infinity) - (b.lowest ?? Infinity),
  expensive: (a, b) => (b.lowest ?? -1) - (a.lowest ?? -1),
  drop: (a, b) => (b.drop ?? 0) - (a.drop ?? 0),
  off: (a, b) => discountPercent(b) - discountPercent(a) || (b.drop ?? 0) - (a.drop ?? 0),
};

const axisValues = (summaries: ProductSummary[], axis: Axis) =>
  sortAxisValues(axis, [...new Set(summaries.flatMap((s) => s.product.variants.map((v) => v.attributes[axis]).filter((v): v is string => Boolean(v))))]);

function readFilters(params: URLSearchParams, category?: string, brand?: string): Filters {
  return {
    category: category ?? params.get("category"),
    brands: brand ? [brand] : list(params.get("brand")),
    min: num(params.get("min")),
    max: num(params.get("max")),
    inStock: params.get("stock") === "1",
    attributes: Object.fromEntries(AXES.map((axis) => [axis, list(params.get(axis))]).filter(([, values]) => values.length)),
  };
}

function matches(s: ProductSummary, f: Filters, brandSlugs: Set<string>) {
  const price = s.lowest;
  return (
    (!brandSlugs.size || brandSlugs.has(brandSlug(s.product.brand))) &&
    (!f.inStock || s.inStock) &&
    (f.min === null || (price !== null && price >= f.min)) &&
    (f.max === null || (price !== null && price <= f.max)) &&
    Object.entries(f.attributes).every(([axis, values]) => s.product.variants.some((v) => values.includes(v.attributes[axis as Axis] ?? "")))
  );
}

function GridSkeleton() {
  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
      {Array.from({ length: 10 }, (_, i) => (
        <Skeleton key={i} className="aspect-[3/5]" />
      ))}
    </div>
  );
}

// ক্যাটাগরি পেজে সার্ভার ওই ভাগের পণ্য দিয়ে দেয়, তখন পুরো ক্যাটালগ আর নামাতে হয় না
export function SearchView({ category, brand, initial, extra, heading, crumb, curated = false }: { category?: string; brand?: string; initial?: ProductSummary[]; extra?: ReactNode; heading?: string; crumb?: string; curated?: boolean }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const i18n = useI18n();
  const { t, num: n, prefix, lang } = i18n;
  const { categories, find, name, has } = useCategories();
  const { data, error, loading, reload } = useAsync(() => (initial ? Promise.resolve(initial) : listSummaries()), [], initial ?? null);
  const [drawer, setDrawer] = useState(false);

  const query = params.get("q") ?? "";
  const minOff = num(params.get("minOff"));
  const onlyDropped = params.get("dropped") === "1";
  const filters = readFilters(params, category, brand);

  // প্রতিটা অক্ষরে নয়, খোঁজা শেষ হলে একবার: অ্যাডমিন দেখে কী খোঁজা হচ্ছে
  useEffect(() => {
    if (query.trim()) trackView(`${pathname}?q=${encodeURIComponent(query.trim().toLowerCase().slice(0, 100))}`);
  }, [pathname, query]);
  const sort = (SORTS as readonly string[]).includes(params.get("sort") ?? "") ? (params.get("sort") as Sort) : "popular";

  const update = useCallback(
    (patch: Record<string, string | null>) => {
      const search = new URLSearchParams(window.location.search);
      if (!("page" in patch)) search.delete("page");
      for (const [key, value] of Object.entries(patch)) {
        if (value) search.set(key, value);
        else search.delete(key);
      }
      if (category) search.delete("category");
      const suffix = search.size ? `?${search}` : "";
      if (category && "category" in patch && patch.category !== category) {
        const href = `${patch.category ? categoryPath(prefix, patch.category) : `${prefix}/search/`}${suffix}`;
        startNavProgress(href);
        router.push(href);
      } else {
        router.replace(`${pathname}${suffix}`, { scroll: false });
      }
    },
    [category, pathname, prefix, router],
  );

  const summaries = data ?? [];
  const belongs = (s: ProductSummary) => !filters.category || has(filters.category, s.product);
  const inCategory = summaries.filter(belongs);
  const prices = inCategory.map((s) => s.lowest).filter((p): p is number => p !== null);
  const brandGroups = groupBrands(inCategory).sort(byBrandCount);
  const canonicalBrand = new Map(brandGroups.map((b) => [b.slug, b.name]));
  const normalizedFilters: Filters = {
    ...filters,
    brands: [...new Set(filters.brands.map((b) => canonicalBrand.get(brandSlug(b)) ?? b))],
  };
  const brandSlugs = new Set(normalizedFilters.brands.map(brandSlug));
  const facets: Facets = {
    brands: brandGroups.map((b) => b.name),
    axes: (find(normalizedFilters.category)?.axes ?? AXES).map((axis) => ({ axis, values: axisValues(inCategory, axis) })).filter((f) => f.values.length > 1),
    priceFloor: prices.length ? Math.floor(Math.min(...prices) / 1000) * 1000 : 0,
    priceCeil: prices.length ? Math.ceil(Math.max(...prices) / 1000) * 1000 : 0,
  };
  // খোঁজার শব্দ থাকলে আগে যেটা সবচেয়ে ভালো মেলে; ব্যবহারকারী দাম ধরে সাজালে মিল শুধু বাছাইয়ে লাগে
  const ranked = rankProducts(summaries, (s) => s.product, query, categories);
  const relevance = new Map(ranked.map((r) => [r.item, r.score]));
  const approximate = Boolean(query) && ranked.some((r) => r.partial);
  const byRelevance = (a: ProductSummary, b: ProductSummary) => (relevance.get(b) ?? 0) - (relevance.get(a) ?? 0);
  // কালেকশনের পাতায় (শীত) এডমিনের সাজানো ক্রমই থাকে — রেলেভ্যান্স/জনপ্রিয়তা দিয়ে আবার এলোমেলো করা হয় না
  const hasRecentDropData = summaries.some((s) => s.recentDrop !== undefined);
  const curatedOrder = curated && !query && sort === "popular";
  const results = (curatedOrder ? inCategory : ranked.map((r) => r.item))
    .filter(
      (s) =>
        belongs(s) &&
        matches(s, normalizedFilters, brandSlugs) &&
        (minOff === null || discountPercent(s) >= minOff) &&
        (!onlyDropped || ((hasRecentDropData ? s.recentDrop : s.drop) ?? 0) > 0),
    )
    .sort((a, b) =>
      curatedOrder
        ? byStock(a, b)
        : (query && sort === "popular" ? byRelevance(a, b) || byStock(a, b) : byStock(a, b)) ||
          (onlyDropped && sort === "drop" && hasRecentDropData
            ? (b.recentDrop ?? 0) - (a.recentDrop ?? 0)
            : COMPARE[sort](a, b)),
    );
  const paged = paginate(results, Number(params.get("page")) || 1, PAGE_SIZE);
  const rangeStart = (paged.page - 1) * PAGE_SIZE + 1;
  const rangeEnd = Math.min(paged.page * PAGE_SIZE, results.length);
  const rangeSummary = results.length > 0 ? t.search.showingRange(n(rangeStart), n(rangeEnd), n(results.length)) : "";
  const searchPlaceholder = filters.category
    ? t.search.searchIn(name(filters.category))
    : brand
      ? t.search.searchIn(brand)
      : t.search.searchAllPlaceholder;
  const goTo = (page: number) => {
    update({ page: page > 1 ? String(page) : null });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const active: { label: string; patch: Record<string, string | null> }[] = [
    ...(brand ? [] : normalizedFilters.brands.map((b) => ({ label: b, patch: { brand: normalizedFilters.brands.filter((x) => x !== b).join(",") || null } }))),
    ...(filters.min !== null || filters.max !== null
      ? [{ label: `${formatTaka(filters.min ?? facets.priceFloor, lang)} – ${formatTaka(filters.max ?? facets.priceCeil, lang)}`, patch: { min: null, max: null } }]
      : []),
    ...(filters.inStock ? [{ label: t.search.inStock, patch: { stock: null } }] : []),
    ...(minOff !== null ? [{ label: t.search.minOff(n(minOff)), patch: { minOff: null } }] : []),
    ...(onlyDropped ? [{ label: t.search.recentDrops, patch: { dropped: null } }] : []),
    ...Object.entries(filters.attributes).flatMap(([axis, values]) =>
      values.map((v) => ({ label: `${t.axis[axis as Axis]}: ${v}`, patch: { [axis]: values.filter((x) => x !== v).join(",") || null } })),
    ),
  ];
  // বানান ভুল থাকলে ফল মিললেও কাছাকাছি খোঁজার শব্দ দেখাই ("maxbook" → "macbook"); ফিল্টার থাকলে নয়
  const typo = Boolean(data && query && !loading && !active.length && hasTypo(summaries, (s) => s.product, query, categories));
  const nearQueries = typo ? suggestQueries(summaries, (s) => s.product, query, categories) : [];
  const clearAll = { brand: null, min: null, max: null, stock: null, minOff: null, dropped: null, ...Object.fromEntries(AXES.map((axis) => [axis, null])) };
  const categoryTitle = brand ?? (filters.category ? name(filters.category) : onlyDropped ? t.home.drops : t.search.allProducts);
  const parent = brand ? undefined : find(find(filters.category)?.parent);
  const title = query ? t.search.resultsFor(query) : (heading ?? categoryTitle);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-3">
        <nav aria-label="breadcrumb" className="flex min-w-0 items-center gap-1 text-sm text-dim">
          <Link href={`${prefix}/`} className="hover:text-brand-text">
            {t.nav.home}
          </Link>
          {parent && (
            <>
              <ChevronRight size={14} aria-hidden="true" />
              <Link href={categoryPath(prefix, parent.slug)} className="shrink-0 hover:text-brand-text">
                {name(parent.slug)}
              </Link>
            </>
          )}
          <ChevronRight size={14} aria-hidden="true" />
          {crumb && filters.category ? (
            <>
              <Link href={categoryPath(prefix, filters.category)} className="shrink-0 hover:text-brand-text">
                {categoryTitle}
              </Link>
              <ChevronRight size={14} aria-hidden="true" />
              <span className="truncate text-ink">{crumb}</span>
            </>
          ) : (
            <span className="truncate text-ink">{categoryTitle}</span>
          )}
        </nav>
        <ShareButton
          title={title}
          label
          className="flex h-9 shrink-0 items-center gap-1.5 rounded-sm border border-line bg-surface px-3 text-sm font-semibold text-dim shadow-sm hover:border-dim hover:text-ink"
        />
      </div>

      <div className="flex flex-col gap-3 border-b border-line pb-4 lg:flex-row lg:items-end lg:justify-between lg:gap-6">
        <div className="min-w-0">
          <h1 className="truncate text-xl font-bold tracking-tight text-ink sm:text-2xl">{title}</h1>
          {!loading && <p className="mt-0.5 text-sm text-dim tabular-nums">{t.search.count(n(results.length))}</p>}
        </div>
        <div className="w-full lg:max-w-md lg:shrink-0">
          <SearchBox key={`${query}-${filters.category ?? brand ?? "all"}`} defaultValue={query} placeholder={searchPlaceholder} onSearch={(q) => update({ q: q || null })} />
        </div>
      </div>

      {!brand && facets.brands.length > 0 && <BrandRow brands={facets.brands} selected={normalizedFilters.brands} onSelect={(b) => update({ brand: b })} />}
      {extra}

      <div className="grid gap-5 lg:grid-cols-[256px_minmax(0,1fr)]">
        <aside className="hidden self-start overflow-y-auto overscroll-contain rounded-sm border border-line bg-surface shadow-sm lg:sticky lg:top-[calc(var(--header-h,4.5rem)+1rem)] lg:block lg:max-h-[calc(100dvh-var(--header-h,4.5rem)-2rem)]">
          <FilterPanel filters={normalizedFilters} facets={facets} update={update} />
        </aside>

        <section className="flex min-w-0 flex-col gap-4">
          <div className="grid grid-cols-2 items-center gap-2.5 rounded-sm border border-line bg-surface px-3.5 py-2.5 shadow-sm lg:flex lg:justify-between lg:gap-4">
            <button
              type="button"
              onClick={() => setDrawer(true)}
              className="flex h-9 items-center justify-center gap-2 rounded-sm border border-line px-3 text-sm font-semibold transition-colors hover:border-brand hover:text-brand-text lg:hidden"
            >
              <SlidersHorizontal size={15} aria-hidden="true" />
              {t.search.filters}
              {active.length > 0 && <span className="rounded-full bg-brand px-1.5 text-xs text-brand-ink">{n(active.length)}</span>}
            </button>
            <p className="hidden text-sm font-medium text-dim tabular-nums lg:block">
              {!loading && rangeSummary}
            </p>
            <label className="flex min-w-0 items-center gap-2 text-sm lg:shrink-0">
              <span className="hidden shrink-0 text-dim lg:inline">{t.search.sortBy}</span>
              <select
                value={sort}
                aria-label={t.search.sortBy}
                onChange={(e) => update({ sort: e.target.value === "popular" ? null : e.target.value })}
                className="h-9 w-full min-w-0 rounded-sm border border-line bg-surface px-2.5 font-semibold outline-none focus:border-brand lg:w-auto"
              >
                {SORTS.map((s) => (
                  <option key={s} value={s}>
                    {t.search.sort[s]}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {category && <PageBanner page="category" />}

          {active.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              {active.map((f) => (
                <button key={f.label} type="button" onClick={() => update(f.patch)} className="flex h-8 items-center gap-1.5 rounded-full bg-brand-soft px-3 text-sm font-semibold text-brand-text">
                  {f.label}
                  <X size={14} aria-hidden="true" />
                </button>
              ))}
              <button type="button" onClick={() => update(clearAll)} className="text-sm font-semibold text-dim underline-offset-2 hover:underline">
                {t.search.clear}
              </button>
            </div>
          )}

          {approximate && results.length > 0 && <p className="mb-3 text-sm text-dim">{t.search.approximate(query)}</p>}

          {results.length > 0 && nearQueries.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm text-dim">{t.search.didYouMean}</span>
              {nearQueries.slice(0, 3).map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => update({ q })}
                  className="flex h-8 items-center rounded-full bg-brand-soft px-3 text-sm font-semibold text-brand-text hover:bg-brand hover:text-brand-ink"
                >
                  {q}
                </button>
              ))}
            </div>
          )}

          {loading ? (
            <GridSkeleton />
          ) : error && !data ? (
            <ErrorNotice onRetry={reload} />
          ) : results.length === 0 ? (
            <EmptyState icon={SearchX} title={query ? t.search.notFound(query) : t.search.emptyCategory}>
              {nearQueries.length > 0 && (
                <div className="flex flex-col items-center gap-2">
                  <span className="text-sm text-dim">{t.search.didYouMean}</span>
                  <div className="flex flex-wrap justify-center gap-2">
                    {nearQueries.map((q) => (
                      <button
                        key={q}
                        type="button"
                        onClick={() => update({ q })}
                        className="flex h-9 items-center rounded-full bg-brand-soft px-4 text-sm font-semibold text-brand-text hover:bg-brand hover:text-brand-ink"
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              <SubmitPriceDialog
                product={query}
                trigger={(open) => (
                  <button type="button" onClick={open} className="h-11 rounded-md bg-brand px-5 font-bold text-brand-ink transition-colors hover:bg-brand-hover">
                    {t.search.tellUs}
                  </button>
                )}
              />
            </EmptyState>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
                {paged.items.map((summary, i) => (
                  <ProductCard key={summary.product.id} summary={summary} i18n={i18n} loading={i < 10 ? "eager" : "lazy"} />
                ))}
              </div>
              <Pagination page={paged.page} pages={paged.pages} onChange={goTo} labels={t.common.pager} format={n} summary={rangeSummary} />
            </>
          )}
        </section>
      </div>

      {drawer && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label={t.search.filters}>
          <button type="button" aria-label={t.common.close} onClick={() => setDrawer(false)} className="absolute inset-0 bg-black/45" />
          <div className="absolute inset-y-0 right-0 flex w-full flex-col bg-surface shadow-2xl sm:w-[22rem]">
            <div className="flex h-14 items-center justify-between border-b border-line px-4">
              <span className="font-bold">{t.search.filters}</span>
              <button type="button" aria-label={t.common.close} onClick={() => setDrawer(false)} className="flex size-10 items-center justify-center rounded-md hover:bg-surface-2">
                <X size={20} aria-hidden="true" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto">
              <FilterPanel filters={normalizedFilters} facets={facets} update={update} />
            </div>
            <div className="flex gap-2 border-t border-line p-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]">
              <button type="button" onClick={() => update(clearAll)} className="h-11 flex-1 rounded-md border border-line font-semibold">
                {t.search.clear}
              </button>
              <button type="button" onClick={() => setDrawer(false)} className="h-11 flex-[2] rounded-md bg-brand font-bold text-brand-ink transition-colors hover:bg-brand-hover">
                {t.search.showResults(n(results.length))}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
