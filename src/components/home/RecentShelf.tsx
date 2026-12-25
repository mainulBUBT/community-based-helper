/* eslint-disable @next/next/no-img-element */
"use client";

import Link from "next/link";
import { ProductGlyph } from "@/components/product/ProductIcon";
import { useI18n } from "@/hooks/useI18n";
import { useRecentlyViewed } from "@/hooks/useRecentlyViewed";
import { formatTaka } from "@/utils/format";
import { responsiveImage } from "@/utils/image";
import { SectionEyebrow } from "./Shelf";
import { SlideTrack } from "./SlideTrack";

const THUMB_WIDTHS = [64, 128] as const;

export function RecentShelf() {
  const { t, num, lang, prefix } = useI18n();
  const viewed = useRecentlyViewed();
  const items = viewed.flatMap((v) => (v.card ? [v.card] : []));
  if (!items.length) return null;

  return (
    <section className="content-auto flex flex-col gap-3.5 rounded-md bg-surface p-3.5 shadow-sm ring-1 ring-line-soft sm:p-4 md:p-5">
      <div className="flex items-center justify-between gap-3 border-b border-line-soft/70 pb-2.5">
        <div className="flex min-w-0 flex-1 flex-col items-start gap-1.5">
          <SectionEyebrow>{t.home.recentEyebrow}</SectionEyebrow>
          <h2
            className={`leading-snug font-bold text-ink ${
              lang === "en"
                ? "text-[15.5px] tracking-[0.04em] uppercase sm:text-[17px] md:text-[19px]"
                : "text-[17px] sm:text-[19px] md:text-[22px]"
            }`}
          >
            {t.home.recent}
          </h2>
        </div>

        <span className="inline-flex h-8 shrink-0 items-center rounded-md border border-brand/25 bg-brand-soft/60 px-2.5 text-[12px] font-semibold whitespace-nowrap text-brand-text tabular-nums sm:h-9 sm:px-3.5 sm:text-[13px]">
          {t.home.models(num(items.length))}
        </span>
      </div>

      <SlideTrack>
        {items.map(({ product, lowest, compareAt, inStock, sellerCount }) => {
          const off =
            lowest && compareAt && compareAt > lowest
              ? Math.round(((compareAt - lowest) / compareAt) * 100)
              : 0;
          const image = responsiveImage(product.images, 128, THUMB_WIDTHS, "64px");

          return (
            <div key={product.slug} className="w-[260px] shrink-0 snap-start sm:w-[276px]">
              <Link
                href={`${prefix}/product/${product.slug}/`}
                className="group flex h-full min-w-0 items-center gap-3 rounded-sm border border-line bg-surface p-2.5 transition-[border-color,box-shadow,transform] duration-150 hover:-translate-y-px hover:border-brand/40 hover:shadow-lift"
              >
                <div className="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-sm border border-line-soft bg-white p-1">
                  {image ? (
                    <>
                      <img
                        src={image.src}
                        srcSet={image.srcset}
                        sizes={image.sizes}
                        data-fb={image.fallback}
                        width={64}
                        height={64}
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

                  <span className="flex min-w-0 flex-wrap items-baseline gap-x-1.5 gap-y-0.5">
                    <span className="inline-flex items-baseline gap-1">
                      {lowest && lang === "en" && (
                        <span className="text-[11px] font-medium text-dim">{t.home.priceFrom}</span>
                      )}
                      <span className="shrink-0 text-[14.5px] leading-snug font-bold tracking-tight text-ink tabular-nums">
                        {lowest ? formatTaka(lowest, lang) : t.product.noPrice}
                      </span>
                      {lowest && lang === "bn" && (
                        <span className="text-[11px] font-medium text-dim">{t.home.priceFrom}</span>
                      )}
                    </span>
                    {compareAt && lowest && compareAt > lowest && (
                      <span className="truncate text-[11.5px] text-dim line-through tabular-nums">
                        {formatTaka(compareAt, lang)}
                      </span>
                    )}
                  </span>

                  <span className="flex items-center gap-1.5 text-[11.5px] text-dim">
                    <span
                      className={`size-1.5 shrink-0 rounded-full ${inStock ? "bg-ok" : "bg-faint"}`}
                      aria-hidden="true"
                    />
                    <span className="truncate">{t.home.shopsAt(num(sellerCount))}</span>
                  </span>
                </div>
              </Link>
            </div>
          );
        })}
      </SlideTrack>
    </section>
  );
}
