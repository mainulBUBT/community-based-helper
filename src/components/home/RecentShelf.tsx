"use client";
/* eslint-disable @next/next/no-img-element */

import { ArrowRight, ChevronRight, History } from "lucide-react";
import Link from "next/link";
import { ProductGlyph, ProductIcon } from "@/components/product/ProductIcon";
import { useI18n } from "@/hooks/useI18n";
import { useRecentlyViewed } from "@/hooks/useRecentlyViewed";
import type { SiteI18n } from "@/i18n/site";
import type { CardSummary } from "@/types/catalog";
import { formatTaka } from "@/utils/format";
import { responsiveImage } from "@/utils/image";
import { SlideTrack } from "./SlideTrack";

const THUMB_WIDTHS = [80, 160, 240] as const;

function RecentCard({
  summary,
  i18n,
  featured = false,
}: {
  summary: CardSummary;
  i18n: SiteI18n;
  featured?: boolean;
}) {
  const { t, num, prefix, lang } = i18n;
  const { product, lowest, compareAt, inStock, sellerCount } = summary;
  const image = responsiveImage(product.images, 160, THUMB_WIDTHS, "88px");
  const off = lowest && compareAt && compareAt > lowest ? Math.round(((compareAt - lowest) / compareAt) * 100) : 0;

  return (
    <article
      className={`group relative flex h-full items-center gap-3.5 overflow-hidden rounded-lg border border-line bg-surface p-3 shadow-soft transition-[border-color,box-shadow,transform] hover:-translate-y-px hover:border-brand/45 hover:shadow-lift ${featured ? "sm:gap-4 sm:p-3.5" : ""}`}
    >
      <div className={`relative flex shrink-0 items-center justify-center overflow-hidden rounded-md border border-line-soft bg-white p-1.5 ${featured ? "size-[84px]" : "size-[74px]"}`}>
        {off > 0 && (
          <span className="absolute top-1 left-1 z-10 rounded-xs bg-sale px-1 py-px text-[9.5px] leading-tight font-bold text-white tabular-nums">
            −{num(off)}%
          </span>
        )}
        {image ? (
          <>
            <img
              src={image.src}
              srcSet={image.srcset}
              sizes={image.sizes}
              data-fb={image.fallback}
              width={84}
              height={84}
              alt={product.commodity ? product.name : `${product.brand} ${product.name}`}
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              className="size-full object-contain transition-transform duration-300 group-hover:scale-[1.05]"
            />
            <span data-fb-fallback="" style={{ display: "none" }} className="flex size-10 items-center justify-center text-faint">
              <ProductGlyph category={product.category} size={24} />
            </span>
          </>
        ) : (
          <ProductIcon product={product} size="sm" plain />
        )}
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="truncate text-[10px] font-bold tracking-widest text-faint uppercase">
          {product.brand}
        </span>
        <Link
          href={`${prefix}/product/${product.slug}/`}
          className={`line-clamp-2 leading-snug font-semibold text-ink after:absolute after:inset-0 hover:text-brand ${featured ? "text-[14.5px] sm:text-[15.5px]" : "text-[13.5px]"}`}
        >
          {product.name}
        </Link>
        <div className="mt-1 flex flex-wrap items-baseline gap-x-2">
          <span className={`font-bold tracking-tight text-ink tabular-nums ${featured ? "text-[17px]" : "text-[15px]"}`}>
            {lowest ? formatTaka(lowest, lang) : t.product.noPrice}
          </span>
          {compareAt && lowest && compareAt > lowest && (
            <span className="text-[11.5px] text-faint line-through tabular-nums">{formatTaka(compareAt, lang)}</span>
          )}
        </div>
        <div className="mt-0.5 flex min-w-0 items-center gap-1.5 text-[11.5px] text-dim">
          <span className={`size-1.5 shrink-0 rounded-full ${inStock ? "bg-ok" : "bg-faint"}`} aria-hidden="true" />
          <span className="truncate">{t.product.stores(num(sellerCount))}</span>
        </div>
      </div>

      {featured ? (
        <>
          <span className="hidden shrink-0 items-center gap-1 rounded-md bg-brand px-3 py-2 text-[12.5px] font-bold text-brand-ink shadow-sm transition-colors group-hover:bg-brand-hover sm:inline-flex">
            {t.home.recentCta}
            <ArrowRight size={14} aria-hidden="true" className="transition-transform group-hover:translate-x-0.5" />
          </span>
          <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-brand-soft text-brand sm:hidden">
            <ChevronRight size={16} aria-hidden="true" />
          </span>
        </>
      ) : (
        <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-surface-2 text-faint transition-colors group-hover:bg-brand-soft group-hover:text-brand">
          <ChevronRight size={15} aria-hidden="true" />
        </span>
      )}
    </article>
  );
}

export function RecentShelf() {
  const i18n = useI18n();
  const { t, num } = i18n;
  const viewed = useRecentlyViewed();
  const items = viewed.flatMap((v) => (v.card ? [v.card] : []));
  if (!items.length) return null;

  const isSingle = items.length === 1;
  const isFew = items.length <= 3;

  return (
    <section className="content-auto rounded-xl border border-line bg-surface shadow-soft">
      <div className="relative flex items-center justify-between gap-3 overflow-hidden rounded-t-[11px] bg-gradient-to-r from-[#1e293b] via-[#273549] to-[#0f766e] px-4 py-3 text-white md:px-5 md:py-3.5">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -top-10 -right-10 size-36 rounded-full bg-white/10"
        />
        <div className="relative flex min-w-0 items-center gap-2.5 md:gap-3">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-white/15 ring-1 ring-white/25 md:size-9">
            <History size={17} aria-hidden="true" />
          </span>
          <div className="flex min-w-0 flex-col gap-0.5">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <h2 className="truncate text-[15px] leading-tight font-bold tracking-tight md:text-[17px]">
                {t.home.recent}
              </h2>
              <span className="inline-flex shrink-0 items-center rounded-xs bg-white/20 px-1.5 py-0.5 text-[10px] leading-none font-bold text-white ring-1 ring-white/20 tabular-nums">
                {num(items.length)}
              </span>
            </div>
            <p className="truncate text-[11.5px] text-white/80 md:text-[12px]">{t.home.recentSub}</p>
          </div>
        </div>
      </div>

      <div className="p-3.5 md:p-5">
        {isSingle ? (
          <RecentCard summary={items[0]} i18n={i18n} featured />
        ) : isFew ? (
          <div className={`grid grid-cols-1 gap-3 ${items.length === 2 ? "md:grid-cols-2" : "md:grid-cols-2 lg:grid-cols-3"}`}>
            {items.map((summary) => (
              <RecentCard key={summary.product.slug} summary={summary} i18n={i18n} />
            ))}
          </div>
        ) : (
          <SlideTrack>
            {items.map((summary) => (
              <div key={summary.product.slug} className="w-[276px] shrink-0 snap-start sm:w-[304px]">
                <RecentCard summary={summary} i18n={i18n} />
              </div>
            ))}
          </SlideTrack>
        )}
      </div>
    </section>
  );
}
