/* eslint-disable @next/next/no-img-element */
"use client";

import { History } from "lucide-react";
import Link from "next/link";
import { ProductGlyph } from "@/components/product/ProductIcon";
import { useI18n } from "@/hooks/useI18n";
import { useRecentlyViewed } from "@/hooks/useRecentlyViewed";
import { formatTaka } from "@/utils/format";
import { responsiveImage } from "@/utils/image";
import { BlendedShelf } from "./BlendedShelf";
import { SlideTrack } from "./SlideTrack";

const THUMB_WIDTHS = [64, 128] as const;

export function RecentShelf() {
  const { t, num, lang, prefix } = useI18n();
  const viewed = useRecentlyViewed();
  const items = viewed.flatMap((v) => (v.card ? [v.card] : []));
  if (!items.length) return null;

  return (
    <BlendedShelf
      tone="night"
      fadeSize="sm"
      header={
        <div className="flex flex-col gap-3.5 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
          <div className="flex min-w-0 items-start gap-3 sm:items-center">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-fest-sun text-fest-sun-ink shadow-soft sm:size-11">
              <History size={19} strokeWidth={2.3} className="sm:size-[21px]" aria-hidden="true" />
            </span>
            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <span className="inline-flex w-fit items-center gap-1.5 rounded-sm bg-fest-cream px-2 py-0.5 text-[10px] leading-none font-bold text-fest-night sm:text-[11px]">
                <span className="size-1.5 rounded-full bg-emerald-600" aria-hidden="true" />
                {t.home.models(num(items.length))}
              </span>
              <h2 className="text-base leading-snug font-bold tracking-tight text-fest-cream sm:text-lg md:text-[21px]">
                {t.home.recent}
              </h2>
              <p className="line-clamp-2 text-[11.5px] leading-snug text-white/90 sm:line-clamp-1 sm:text-xs md:text-[13px]">
                {t.home.recentSub}
              </p>
            </div>
          </div>

          <span className="inline-flex h-8 w-fit shrink-0 items-center justify-center rounded-md bg-fest-sun px-3 text-xs font-bold text-fest-sun-ink tabular-nums shadow-soft sm:h-9 sm:px-3.5 md:text-[13px]">
            {num(items.length)}
          </span>
        </div>
      }
    >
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
    </BlendedShelf>
  );
}
