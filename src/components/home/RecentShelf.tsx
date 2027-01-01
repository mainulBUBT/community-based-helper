/* eslint-disable @next/next/no-img-element */
"use client";

import Link from "@/components/ui/Link";
import { ProductGlyph } from "@/components/product/ProductIcon";
import { ProductPrice } from "@/components/product/ProductPrice";
import { SaveButton } from "@/components/product/SaveButton";
import { SellerAvatarStack } from "@/components/seller/SellerAvatarStack";
import { useI18n } from "@/hooks/useI18n";
import { useRecentlyViewed } from "@/hooks/useRecentlyViewed";
import { responsiveImage } from "@/utils/image";
import { ShelfCornerArt, ShelfHeader } from "./Shelf";
import { SlideTrack } from "./SlideTrack";

const THUMB_WIDTHS = [80, 160] as const;

export function RecentShelf() {
  const i18n = useI18n();
  const { t, num, lang, prefix } = i18n;
  const viewed = useRecentlyViewed();
  const items = viewed.flatMap((v) => (v.card ? [v.card] : []));
  if (!items.length) return null;

  return (
    <section className="content-auto relative flex flex-col gap-3.5 overflow-hidden rounded-md bg-surface p-3.5 shadow-sm ring-1 ring-line-soft sm:p-4 md:p-5">
      <ShelfCornerArt variant="history" />
      <ShelfHeader
        eyebrow={t.home.recentEyebrow}
        title={t.home.recent}
        lang={lang}
        action={
          <span className="inline-flex h-8 shrink-0 items-center rounded-md border border-brand/25 bg-brand-soft/60 px-2.5 text-[12px] font-semibold whitespace-nowrap text-brand-text tabular-nums sm:h-9 sm:px-3.5 sm:text-[13px]">
            {t.home.models(num(items.length))}
          </span>
        }
      />

      <div className="relative z-10">
        <SlideTrack>
        {items.map(({ product, lowest, compareAt, inStock, sellerCount, sellers }) => {
          const off =
            lowest && compareAt && compareAt > lowest
              ? Math.round(((compareAt - lowest) / compareAt) * 100)
              : 0;
          const image = responsiveImage(product.images, 160, THUMB_WIDTHS, "76px");

          return (
            <div key={product.slug} className="w-[288px] shrink-0 snap-start sm:w-[316px]">
              <article className="group relative flex h-full min-w-0 items-center gap-3 rounded-sm border border-line bg-surface p-3 transition-[border-color,box-shadow,transform] duration-150 hover:-translate-y-px hover:border-brand/40 hover:shadow-lift">
                <div className="flex size-[72px] shrink-0 items-center justify-center overflow-hidden rounded-sm border border-line-soft bg-white p-1.5 sm:size-[76px]">
                  {image ? (
                    <>
                      <img
                        src={image.src}
                        srcSet={image.srcset}
                        sizes={image.sizes}
                        data-fb={image.fallback}
                        width={76}
                        height={76}
                        alt={product.commodity ? product.name : `${product.brand} ${product.name}`}
                        loading="lazy"
                        decoding="async"
                        referrerPolicy="no-referrer"
                        className="size-full overflow-hidden object-contain text-transparent transition-transform duration-200 group-hover:scale-105"
                      />
                      <span
                        data-fb-fallback=""
                        style={{ display: "none" }}
                        className="flex size-10 items-center justify-center text-faint"
                      >
                        <ProductGlyph category={product.category} size={24} />
                      </span>
                    </>
                  ) : (
                    <ProductGlyph category={product.category} size={26} />
                  )}
                </div>

                <div className="flex min-w-0 flex-1 flex-col gap-1">
                  <div className="flex min-w-0 items-center justify-between gap-2">
                    <span className="truncate text-xs leading-snug font-semibold tracking-wide text-dim uppercase">
                      {product.brand}
                    </span>
                    {off > 0 && (
                      <span className="shrink-0 rounded-xs bg-sale-soft px-2 py-0.5 text-xs leading-none font-bold text-sale ring-1 ring-sale/25 tabular-nums">
                        −{num(off)}%
                      </span>
                    )}
                  </div>

                  <Link
                    href={`${prefix}/product/${product.slug}/`}
                    className="line-clamp-2 text-sm leading-5 font-semibold text-ink transition-colors after:absolute after:inset-0 group-hover:text-brand-text"
                  >
                    {product.name}
                  </Link>

                  <ProductPrice
                    lowest={lowest}
                    compareAt={compareAt}
                    showFrom
                    i18n={i18n}
                    priceClassName="text-base"
                  />

                  <div className="flex items-center justify-between gap-2 pt-0.5">
                    <SellerAvatarStack
                      sellers={sellers}
                      total={sellerCount}
                      lang={lang}
                      size={20}
                      inStock={inStock}
                    />
                    <SaveButton slug={product.slug} compact />
                  </div>
                </div>
              </article>
            </div>
          );
        })}
        </SlideTrack>
      </div>
    </section>
  );
}
