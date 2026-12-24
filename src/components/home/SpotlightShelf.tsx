/* eslint-disable @next/next/no-img-element */
"use client";

import { ArrowRight, Flame } from "lucide-react";
import Link from "next/link";
import { useCallback, useRef, useState } from "react";
import { CategoryIcon } from "@/components/product/CategoryIcon";
import { ProductGlyph } from "@/components/product/ProductIcon";
import { SellerLogo } from "@/components/seller/SellerLogo";
import { Skeleton } from "@/components/ui/Skeleton";
import { useI18n } from "@/hooks/useI18n";
import { spotlightUrl } from "@/services/catalog";
import type { SpotlightCategory, SpotlightData, SpotlightItem } from "@/types/home";
import { formatTaka } from "@/utils/format";
import { responsiveImage } from "@/utils/image";
import { categoryPath } from "@/utils/url";
import { BlendedShelf } from "./BlendedShelf";
import { ScrollableTabs } from "./ScrollableTabs";

const SPOTLIGHT_SIZE = 12;
const THUMB_WIDTHS = [72, 144] as const;

function discountPct(lowest: number | null, compareAt: number | null) {
  if (!lowest || !compareAt || compareAt <= lowest) return 0;
  return Math.round(((compareAt - lowest) / compareAt) * 100);
}

function rankBadgeClass(rank: number) {
  if (rank === 1) return "bg-fest-sun text-fest-sun-ink shadow-soft";
  if (rank === 2) return "bg-surface-2 text-ink ring-1 ring-line";
  if (rank === 3) return "bg-fest-clay-mid text-white shadow-soft";
  return "bg-surface-2 text-dim";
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
  const items: SpotlightItem[] =
    (data[current.slug] ?? (initial?.slug === current.slug ? initial : null))?.items.slice(0, SPOTLIGHT_SIZE) ?? [];
  const busy = !items.length && loading === current.slug;

  return (
    <BlendedShelf
      tone="pine"
      header={
        <div className="flex flex-col gap-3.5 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
          <div className="flex min-w-0 items-start gap-3 sm:items-center">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-fest-sun text-fest-sun-ink shadow-soft sm:size-11">
              <Flame size={19} strokeWidth={2.3} className="sm:size-[21px]" aria-hidden="true" />
            </span>
            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <span className="inline-flex w-fit items-center gap-1.5 rounded-sm bg-fest-cream px-2 py-0.5 text-[10px] leading-none font-bold text-fest-pine sm:text-[11px]">
                <span className="size-1.5 rounded-full bg-emerald-600" aria-hidden="true" />
                {t.home.spotlightEyebrow(currentName)}
              </span>
              <h2 className="text-base leading-snug font-bold tracking-tight text-fest-cream sm:text-lg md:text-[21px]">
                {t.home.spotlight}
              </h2>
              <p className="line-clamp-2 text-[11.5px] leading-snug text-white/90 sm:line-clamp-1 sm:text-xs md:text-[13px]">
                {t.home.spotlightSub}
              </p>
            </div>
          </div>

          <Link
            href={categoryPath(prefix, current.slug)}
            className="inline-flex h-9 w-full shrink-0 items-center justify-center gap-1.5 rounded-md bg-fest-sun px-3.5 text-xs font-bold whitespace-nowrap text-fest-sun-ink shadow-soft transition-transform duration-150 hover:-translate-y-px sm:w-auto sm:justify-start sm:px-4 md:text-[13px]"
          >
            <span>{t.home.seeAllIn(num(current.total))}</span>
            <ArrowRight size={14} aria-hidden="true" />
          </Link>
        </div>
      }
      subheader={
        <div className="px-4 pb-3 sm:px-5 md:px-6">
          <ScrollableTabs role="tablist" label={t.home.spotlight}>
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
                  className={`inline-flex h-8 shrink-0 items-center gap-1.5 rounded-md border px-3 text-[11.5px] font-semibold whitespace-nowrap transition-colors sm:text-xs ${
                    activeTab
                      ? "border-fest-sun bg-fest-sun text-fest-sun-ink shadow-soft"
                      : "border-fest-cream bg-fest-cream text-fest-pine hover:border-white hover:bg-white"
                  }`}
                >
                  <CategoryIcon name={c.icon} size={13} />
                  <span>{lang === "en" ? c.nameEn : c.name}</span>
                </button>
              );
            })}
          </ScrollableTabs>
        </div>
      }
    >
      <div aria-busy={busy}>
        {items.length > 0 ? (
          <ol className="grid grid-cols-1 gap-2 sm:grid-cols-2 sm:gap-2.5 lg:grid-cols-3">
            {items.map(({ product, lowest, compareAt, inStock, sellerCount, cheapestSeller }, idx) => {
              const rank = idx + 1;
              const off = discountPct(lowest, compareAt);
              const image = responsiveImage(product.images, 144, THUMB_WIDTHS, "72px");
              const extraShops = Math.max(0, sellerCount - 1);

              return (
                <li key={product.slug} className="min-w-0">
                  <Link
                    href={`${prefix}/product/${product.slug}/`}
                    className={`group flex h-full min-w-0 items-center gap-2.5 rounded-md border p-2 transition-[border-color,box-shadow,transform] duration-150 hover:-translate-y-px hover:shadow-soft sm:gap-3 sm:p-2.5 ${
                      rank === 1
                        ? "border-fest-sun bg-fest-card-top ring-1 ring-fest-sun/60"
                        : "border-line bg-surface hover:border-brand/50"
                    }`}
                  >
                    <span
                      className={`flex size-6 shrink-0 items-center justify-center rounded-sm text-[11px] leading-none font-bold tabular-nums ${rankBadgeClass(rank)}`}
                    >
                      {num(rank)}
                    </span>

                    <div className="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-sm border border-line-soft bg-white p-1.5 sm:size-[68px]">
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

                      <div className="mt-auto flex flex-col gap-1 pt-1">
                        <span className="flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5">
                          <span className="text-[13.5px] leading-none font-bold tracking-tight text-ink tabular-nums sm:text-[14.5px]">
                            {lowest ? formatTaka(lowest, lang) : t.product.noPrice}
                          </span>
                          {compareAt && lowest && compareAt > lowest && (
                            <span className="text-[10.5px] leading-tight text-dim line-through tabular-nums">
                              {formatTaka(compareAt, lang)}
                            </span>
                          )}
                        </span>

                        <div className="flex items-center gap-1.5 text-[10.5px] text-dim sm:text-[11px]">
                          {cheapestSeller ? (
                            <>
                              <SellerLogo seller={cheapestSeller} size={15} />
                              <span className="min-w-0 flex-1 truncate font-medium">
                                {cheapestSeller.name}
                              </span>
                              {extraShops > 0 && (
                                <span className="shrink-0 rounded-full bg-brand-soft px-1.5 py-0.5 text-[10px] leading-none font-bold text-brand-text tabular-nums">
                                  +{num(extraShops)}
                                </span>
                              )}
                            </>
                          ) : (
                            <span className="inline-flex items-center gap-1 whitespace-nowrap">
                              <span
                                className={`size-1.5 shrink-0 rounded-full ${inStock ? "bg-ok" : "bg-faint"}`}
                                aria-hidden="true"
                              />
                              {t.product.stores(num(sellerCount))}
                            </span>
                          )}
                        </div>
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
              <Skeleton key={`skel-${i}`} className="h-[88px] rounded-md" />
            ))}
          </div>
        )}
      </div>
    </BlendedShelf>
  );
}
