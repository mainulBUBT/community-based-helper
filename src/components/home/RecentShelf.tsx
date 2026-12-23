/* eslint-disable @next/next/no-img-element */
"use client";

import { History } from "lucide-react";
import Link from "next/link";
import { ProductGlyph } from "@/components/product/ProductIcon";
import { useI18n } from "@/hooks/useI18n";
import { useRecentlyViewed } from "@/hooks/useRecentlyViewed";
import { formatTaka } from "@/utils/format";
import { responsiveImage } from "@/utils/image";
import { SlideTrack } from "./SlideTrack";

const THUMB_WIDTHS = [64, 128] as const;

export function RecentShelf() {
  const { t, num, lang, prefix } = useI18n();
  const viewed = useRecentlyViewed();
  const items = viewed.flatMap((v) => (v.card ? [v.card] : []));
  if (!items.length) return null;

  return (
    <section className="content-auto overflow-hidden rounded-xl border border-line bg-surface shadow-lift">
      <div className="relative flex items-center justify-between gap-3 overflow-hidden bg-slate-900 bg-gradient-to-r from-slate-900 via-slate-800 to-zinc-800 px-3.5 py-2.5 text-white sm:px-5">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -top-10 -right-8 size-28 rounded-full bg-white/6"
        />
        <div className="relative flex min-w-0 items-center gap-2.5">
          <span className="flex size-7.5 shrink-0 items-center justify-center rounded-md bg-white/15 text-white ring-1 ring-white/20 sm:size-8">
            <History size={16} strokeWidth={2.2} aria-hidden="true" />
          </span>
          <div className="flex min-w-0 flex-wrap items-baseline gap-x-2 gap-y-0.5">
            <h2 className="truncate text-[14.5px] leading-tight font-bold tracking-tight text-white sm:text-[16px]">
              {t.home.recent}
            </h2>
            <span className="hidden truncate text-[11.5px] text-white/75 md:inline">
              {t.home.recentSub}
            </span>
          </div>
        </div>

        <span className="relative shrink-0 rounded-full bg-white/15 px-2 py-0.5 text-[10.5px] leading-none font-bold text-white tabular-nums ring-1 ring-white/20">
          {num(items.length)}
        </span>
      </div>

      <div className="p-2.5 sm:p-3.5">
        <SlideTrack>
          {items.map(({ product, lowest, compareAt, inStock, sellerCount }) => {
            const off =
              lowest && compareAt && compareAt > lowest
                ? Math.round(((compareAt - lowest) / compareAt) * 100)
                : 0;
            const image = responsiveImage(product.images, 128, THUMB_WIDTHS, "64px");

            return (
              <div key={product.slug} className="w-[238px] shrink-0 snap-start sm:w-[254px]">
                <Link
                  href={`${prefix}/product/${product.slug}/`}
                  className="group flex h-full min-w-0 items-center gap-2.5 rounded-lg border border-line bg-surface p-2 transition-[border-color,box-shadow,transform] duration-150 hover:-translate-y-px hover:border-brand/50 hover:shadow-soft"
                >
                  <div className="flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-md border border-line-soft bg-white p-1 sm:size-15">
                    {image ? (
                      <>
                        <img
                          src={image.src}
                          srcSet={image.srcset}
                          sizes={image.sizes}
                          data-fb={image.fallback}
                          width={60}
                          height={60}
                          alt={product.commodity ? product.name : `${product.brand} ${product.name}`}
                          loading="lazy"
                          decoding="async"
                          referrerPolicy="no-referrer"
                          className="size-full object-contain transition-transform duration-200 group-hover:scale-105"
                        />
                        <span
                          data-fb-fallback=""
                          style={{ display: "none" }}
                          className="flex size-7 items-center justify-center text-faint"
                        >
                          <ProductGlyph category={product.category} size={20} />
                        </span>
                      </>
                    ) : (
                      <ProductGlyph category={product.category} size={22} />
                    )}
                  </div>

                  <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <div className="flex items-center justify-between gap-1.5">
                      <span className="truncate text-[9.5px] font-semibold tracking-wider text-dim uppercase">
                        {product.brand}
                      </span>
                      {off > 0 && (
                        <span className="shrink-0 rounded-xs bg-sale-soft px-1 py-0.5 text-[9px] leading-none font-bold text-sale tabular-nums">
                          −{num(off)}%
                        </span>
                      )}
                    </div>

                    <span className="line-clamp-1 text-[12px] leading-snug font-semibold text-ink transition-colors group-hover:text-brand-text sm:text-[12.5px]">
                      {product.name}
                    </span>

                    <div className="flex items-baseline gap-1.5">
                      <span className="text-[13px] leading-none font-bold tracking-tight text-ink tabular-nums sm:text-[13.5px]">
                        {lowest ? formatTaka(lowest, lang) : t.product.noPrice}
                      </span>
                      {compareAt && lowest && compareAt > lowest && (
                        <span className="truncate text-[10px] text-dim line-through tabular-nums">
                          {formatTaka(compareAt, lang)}
                        </span>
                      )}
                    </div>

                    <span className="flex items-center gap-1 text-[10px] text-dim">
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
      </div>
    </section>
  );
}
