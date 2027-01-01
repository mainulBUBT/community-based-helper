"use client";

import Link from "@/components/ui/Link";
import { useCallback, useEffect, useRef, useState } from "react";
import { CategoryIcon } from "@/components/product/CategoryIcon";
import { ProductIcon } from "@/components/product/ProductIcon";
import { ProductPrice } from "@/components/product/ProductPrice";
import { SaveButton } from "@/components/product/SaveButton";
import { SellerAvatarStack } from "@/components/seller/SellerAvatarStack";
import { Skeleton } from "@/components/ui/Skeleton";
import { useI18n } from "@/hooks/useI18n";
import { spotlightUrl } from "@/services/catalog";
import type { SpotlightCategory, SpotlightData, SpotlightItem } from "@/types/home";
import { discountPercent } from "@/utils/catalog";
import { categoryPath } from "@/utils/url";
import { HorizontalCardMeta, ShelfActionLink, ShelfCornerArt, ShelfHeader } from "./Shelf";

const SPOTLIGHT_SIZE = 12;
const MIN_AUTO_ITEMS = 3;

export function SpotlightShelf({
  categories,
  initial,
}: {
  categories: SpotlightCategory[];
  initial: SpotlightData | null;
}) {
  const i18n = useI18n();
  const { t, num, lang, prefix } = i18n;
  const first = categories[0];
  const [active, setActive] = useState(first?.slug ?? "");
  const [data, setData] = useState<Record<string, SpotlightData>>(() =>
    initial ? { [initial.slug]: initial } : {},
  );
  const [loading, setLoading] = useState<string | null>(null);
  const loaded = useRef(new Set(initial ? [initial.slug] : []));
  const pending = useRef(new Set<string>());
  const tabsRef = useRef<HTMLDivElement>(null);
  const pickedRef = useRef(false);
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

  const controllers = useRef<Set<AbortController>>(new Set());

  useEffect(() => {
    const set = controllers.current;
    return () => {
      for (const c of set) c.abort();
      set.clear();
    };
  }, []);

  const load = useCallback((slug: string, onDone?: () => void) => {
    if (!slug) return;
    if (loaded.current.has(slug)) {
      onDone?.();
      return;
    }
    if (pending.current.has(slug)) return;
    pending.current.add(slug);
    if (!onDone) setLoading(slug);
    const controller = new AbortController();
    controllers.current.add(controller);
    fetch(spotlightUrl(slug), { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error(`spotlight ${slug}: ${response.status}`);
        return response.json() as Promise<SpotlightData>;
      })
      .then((result) => {
        loaded.current.add(slug);
        setData((prev) => ({ ...prev, [slug]: result }));
        onDone?.();
      })
      .catch(() => {})
      .finally(() => {
        controllers.current.delete(controller);
        pending.current.delete(slug);
        setLoading((current) => (current === slug ? null : current));
      });
  }, []);

  const centerTab = useCallback((el: HTMLButtonElement | null | undefined) => {
    const track = tabsRef.current;
    if (!track || !el) return;
    const center = el.offsetLeft + el.offsetWidth / 2 - track.clientWidth / 2;
    track.scrollTo({ left: Math.max(0, center), behavior: "smooth" });
  }, []);

  const select = (slug: string, el: HTMLButtonElement) => {
    pickedRef.current = true;
    setActive(slug);
    load(slug);
    centerTab(el);
  };

  useEffect(() => {
    if (pickedRef.current) return;
    const pool = categories.filter((c) => c.total >= MIN_AUTO_ITEMS);
    if (!pool.length) return;
    pickedRef.current = true;
    const pick = pool[Math.floor(Math.random() * pool.length)];
    if (!pick || pick.slug === active) return;
    // ডেটা আসার পরই স্লাইড বদলায় — যাতে SSR কার্ড সরিয়ে ১২টা skeleton ফ্ল্যাশ না হয়
    load(pick.slug, () => {
      setActive(pick.slug);
      const btn = tabsRef.current?.querySelector<HTMLButtonElement>(`[data-slug="${CSS.escape(pick.slug)}"]`);
      centerTab(btn);
    });
  }, [categories, load, centerTab, active]);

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
    return "bg-accent text-gold-ink shadow-soft";
  };

  const cardClass = (i: number) => {
    if (i === 0) return "border-gold/60 bg-gradient-to-br from-gold-soft via-gold-soft/40 to-surface ring-1 ring-gold/30 hover:border-gold";
    if (i === 1) return "border-brand/45 bg-gradient-to-br from-brand-soft via-brand-soft/40 to-surface ring-1 ring-brand/20 hover:border-brand";
    if (i === 2) return "border-accent/45 bg-gradient-to-br from-accent-soft via-accent-soft/40 to-surface ring-1 ring-accent/20 hover:border-accent";
    return "border-line bg-surface hover:border-brand/40";
  };

  return (
    <section className="content-auto relative flex flex-col gap-3.5 overflow-hidden rounded-md bg-surface p-3.5 shadow-sm ring-1 ring-line-soft sm:p-4 md:p-5">
      <ShelfCornerArt variant="spotlight" />
      <ShelfHeader
        eyebrow={t.home.spotlightEyebrow(lang === "en" ? current.nameEn : current.name)}
        title={t.home.spotlight}
        lang={lang}
        action={<ShelfActionLink href={categoryPath(prefix, current.slug)} label={t.home.seeAllIn(num(current.total))} />}
      />

      <div
        ref={tabsRef}
        role="tablist"
        aria-label={t.home.spotlight}
        style={tabMask ? { maskImage: tabMask, WebkitMaskImage: tabMask } : undefined}
        className="no-scrollbar relative z-10 flex flex-nowrap items-center gap-1.5 overflow-x-auto scroll-smooth py-0.5 sm:gap-2"
      >
        {categories.map((c) => {
          const activeTab = c.slug === current.slug;
          return (
            <button
              key={c.slug}
              type="button"
              role="tab"
              data-slug={c.slug}
              aria-selected={activeTab}
              onClick={(e) => select(c.slug, e.currentTarget)}
              onMouseEnter={() => load(c.slug)}
              onFocus={() => load(c.slug)}
              className={`inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border px-3.5 text-[13px] font-semibold whitespace-nowrap transition-colors ${
                activeTab
                  ? "border-brand bg-brand text-brand-ink hover:border-brand-hover hover:bg-brand-hover"
                  : "border-line bg-surface text-ink hover:border-brand hover:text-brand-text"
              }`}
            >
              <CategoryIcon name={c.icon} size={14} />
              {lang === "en" ? c.nameEn : c.name}
            </button>
          );
        })}
      </div>

      <div aria-busy={busy} className="relative z-10">
        {items.length ? (
          <ol className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 sm:gap-3 lg:grid-cols-3">
            {items.map((item, i) => {
              const { product, lowest, compareAt, inStock, sellerCount, sellers } = item;
              const off = discountPercent(item);
              return (
              <li key={product.slug} className="min-w-0">
                <article
                  className={`group relative flex h-full min-w-0 items-center gap-3 rounded-sm border p-2.5 transition-[border-color,box-shadow,transform] duration-150 hover:-translate-y-px hover:shadow-lift sm:gap-3.5 sm:p-3 ${cardClass(i)}`}
                >
                  <div className="relative flex size-24 shrink-0 items-center justify-center overflow-hidden rounded-sm border border-line-soft bg-white p-1 sm:size-[104px] lg:size-[108px]">
                    {i < 3 && (
                      <span
                        className={`absolute top-1 left-1 z-10 flex size-5.5 items-center justify-center rounded-sm text-xs leading-none font-bold tabular-nums ${rankClass(i)}`}
                      >
                        {num(i + 1)}
                      </span>
                    )}
                    <ProductIcon product={product} size="fill" plain />
                  </div>

                  <HorizontalCardMeta
                    kicker={
                      <span className="text-xs leading-snug font-semibold tracking-wide text-dim uppercase">
                        {product.brand}
                      </span>
                    }
                    title={
                      <Link
                        href={`${prefix}/product/${product.slug}/`}
                        className="line-clamp-2 text-sm leading-5 font-semibold text-ink transition-colors after:absolute after:inset-0 group-hover:text-brand-text sm:text-[15px]"
                      >
                        {product.name}
                      </Link>
                    }
                    offPct={off}
                    offLabel={off > 0 ? `−${num(off)}%` : undefined}
                    price={
                      lowest ? (
                        <ProductPrice
                          lowest={lowest}
                          compareAt={compareAt}
                          showFrom
                          i18n={i18n}
                          priceClassName="text-base @min-[310px]:text-[17px]"
                          className="@min-[310px]:justify-end @min-[310px]:text-right"
                        />
                      ) : null
                    }
                    footer={
                      <SellerAvatarStack
                        sellers={sellers}
                        total={sellerCount}
                        lang={lang}
                        size={20}
                        inStock={inStock}
                      />
                    }
                  />
                  <SaveButton slug={product.slug} compact className="self-start sm:self-center" />
                </article>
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
