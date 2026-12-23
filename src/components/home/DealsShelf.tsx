/* eslint-disable @next/next/no-img-element */
import { ArrowRight, TrendingDown } from "lucide-react";
import Link from "next/link";
import { ProductGlyph, ProductIcon } from "@/components/product/ProductIcon";
import { SaveButton } from "@/components/product/SaveButton";
import { SellerLogo } from "@/components/seller/SellerLogo";
import type { SiteI18n } from "@/i18n/site";
import type { HomeDealData } from "@/types/home";
import { formatTaka } from "@/utils/format";
import { responsiveImage } from "@/utils/image";
import { SlideItem } from "./SlideItem";
import { SlideTrack } from "./SlideTrack";

const CARD_WIDTHS = [160, 320] as const;
const CARD_SIZES = "(min-width: 1280px) 195px, (min-width: 1024px) 19vw, (min-width: 640px) 31vw, 46vw";

export function DealsShelf({
  deals,
  interval,
  i18n,
}: {
  deals: HomeDealData[];
  interval: number;
  i18n: SiteI18n;
}) {
  const { t, num, lang, prefix } = i18n;
  if (!deals.length) return null;

  const maxAmount = Math.max(...deals.map((d) => d.amount), 0);
  const maxPct = Math.max(...deals.map((d) => d.discountPct), 0);

  return (
    <section className="content-auto overflow-hidden rounded-xl border border-line bg-surface shadow-lift">
      <div className="relative flex flex-col gap-3 overflow-hidden bg-rose-900 bg-gradient-to-r from-rose-900 via-rose-800 to-amber-900 px-3.5 py-3 text-white sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:px-5 sm:py-3.5 md:px-6 md:py-4">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -top-14 -right-10 size-40 rounded-full bg-amber-400/15"
        />
        <div className="relative flex min-w-0 items-center gap-3">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-white text-rose-800 shadow-soft sm:size-11">
            <TrendingDown size={19} strokeWidth={2.3} className="sm:size-[21px]" aria-hidden="true" />
          </span>
          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <h2 className="text-base leading-tight font-bold tracking-tight text-white sm:text-lg md:text-[21px]">
                {t.home.drops}
              </h2>
              <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-white px-2 py-0.5 text-[10px] leading-none font-bold text-rose-900 sm:gap-1.5 sm:px-2.5 sm:text-[11px]">
                <span className="size-1.5 rounded-full bg-emerald-600" aria-hidden="true" />
                {t.home.dropsEyebrow}
              </span>
            </div>
            <p className="line-clamp-2 text-[11.5px] leading-snug text-white/90 sm:truncate sm:text-xs md:text-[13px]">
              {t.home.dropsSub}
            </p>
          </div>
        </div>

        <div className="relative flex shrink-0 items-center justify-between gap-3 sm:justify-end md:gap-4">
          {maxAmount > 0 && (
            <div className="flex items-center gap-1.5 sm:border-r sm:border-white/25 sm:pr-4 md:flex-col md:items-end md:gap-0">
              <span className="text-[10.5px] font-semibold tracking-wider text-white/85 uppercase">
                {t.home.compareOff(num(maxPct))}
              </span>
              <span className="text-xs leading-tight font-bold text-amber-200 tabular-nums sm:text-sm">
                −{formatTaka(maxAmount, lang)}
              </span>
            </div>
          )}

          <Link
            href={`${prefix}/search/?sort=drop`}
            className="inline-flex h-8 shrink-0 items-center gap-1 rounded-lg bg-white px-3 text-xs font-bold whitespace-nowrap text-rose-900 shadow-soft transition-[background-color,transform] duration-150 hover:-translate-y-px hover:bg-amber-50 sm:h-9 sm:gap-1.5 sm:px-4 md:text-[13px]"
          >
            <span className="hidden sm:inline">{t.home.seeAllIn(num(deals.length))}</span>
            <span className="sm:hidden">{t.common.seeAll}</span>
            <ArrowRight size={14} aria-hidden="true" />
          </Link>
        </div>
      </div>

      <div className="p-3 sm:p-4 md:p-5">
        <SlideTrack interval={interval}>
          {deals.map(({ card, from, amount, daysAgo, discountPct, variantId, cheapestOffer }) => {
            const { product, lowest, sellerCount } = card;
            const href = variantId
              ? `${prefix}/product/${product.slug}/?v=${variantId}`
              : `${prefix}/product/${product.slug}/`;
            const image = responsiveImage(product.images, 240, CARD_WIDTHS, CARD_SIZES);
            const isToday = daysAgo === 0;
            const extraShops = Math.max(0, sellerCount - 1);

            return (
              <SlideItem key={product.slug}>
                <article className="group relative flex h-full min-w-0 flex-col overflow-hidden rounded-lg border border-line bg-surface shadow-soft transition-[border-color,box-shadow,transform] duration-200 hover:-translate-y-0.5 hover:border-brand/40 hover:shadow-lift">
                  <div className="relative flex aspect-[5/4] items-center justify-center overflow-hidden bg-white p-2.5 sm:p-3.5">
                    <span className="absolute top-1.5 left-1.5 z-10 rounded-sm bg-ok px-1.5 py-0.5 text-[9.5px] leading-none font-bold text-white shadow-soft tabular-nums sm:top-2 sm:left-2 sm:text-[10.5px]">
                      −{formatTaka(amount, lang)}
                    </span>
                    <span className="absolute top-1.5 right-1.5 z-10 opacity-90 transition-opacity sm:top-2 sm:right-2 md:opacity-0 md:group-hover:opacity-100 md:focus-within:opacity-100">
                      <SaveButton slug={product.slug} compact />
                    </span>
                    <span
                      className={`absolute bottom-1.5 left-1.5 z-10 inline-flex items-center gap-1 rounded-sm px-1.5 py-0.5 text-[9.5px] leading-none font-semibold sm:bottom-2 sm:left-2 sm:text-[10px] ${
                        isToday
                          ? "bg-gold-soft text-gold-text"
                          : "bg-surface-2/95 text-dim"
                      }`}
                    >
                      {isToday && <span className="size-1 rounded-full bg-gold" aria-hidden="true" />}
                      {t.home.droppedWhen(daysAgo, num(daysAgo))}
                    </span>
                    {image ? (
                      <>
                        <img
                          src={image.src}
                          srcSet={image.srcset}
                          sizes={image.sizes}
                          data-fb={image.fallback}
                          width={220}
                          height={176}
                          alt={product.commodity ? product.name : `${product.brand} ${product.name}`}
                          loading="lazy"
                          decoding="async"
                          referrerPolicy="no-referrer"
                          className="size-full max-h-full max-w-full object-contain transition-transform duration-300 group-hover:scale-[1.06]"
                        />
                        <span
                          data-fb-fallback=""
                          style={{ display: "none" }}
                          className="flex size-10 items-center justify-center text-faint"
                        >
                          <ProductGlyph category={product.category} size={26} />
                        </span>
                      </>
                    ) : (
                      <ProductIcon product={product} size="md" plain />
                    )}
                  </div>

                  <div className="flex flex-1 flex-col border-t border-line-soft p-2.5 sm:p-3">
                    <span className="truncate text-[10px] font-semibold tracking-wider text-dim uppercase">
                      {product.brand}
                    </span>

                    <Link
                      href={href}
                      className="mt-1 line-clamp-2 min-h-[2.2rem] text-[12px] leading-[1.35] font-semibold text-ink after:absolute after:inset-0 hover:text-brand sm:min-h-[2.3rem] sm:text-[13px]"
                    >
                      {product.name}
                    </Link>

                    <div className="mt-1.5 flex flex-col gap-0.5 sm:mt-2">
                      <div className="flex flex-wrap items-center justify-between gap-x-1 gap-y-0.5">
                        <span className="text-[14px] leading-none font-bold tracking-tight text-ink tabular-nums sm:text-[16px]">
                          {lowest ? formatTaka(lowest, lang) : t.product.noPrice}
                        </span>
                        {discountPct > 0 && (
                          <span className="shrink-0 rounded-xs bg-ok-soft px-1.5 py-0.5 text-[9.5px] leading-none font-bold text-ok tabular-nums sm:text-[10px]">
                            −{num(discountPct)}%
                          </span>
                        )}
                      </div>
                      <span className="text-[10.5px] leading-tight text-dim line-through tabular-nums sm:text-[11px]">
                        {formatTaka(from, lang)}
                      </span>
                    </div>

                    <div className="mt-auto flex items-center gap-1.5 pt-2 text-[10.5px] text-dim sm:pt-2.5 sm:text-[11px]">
                      {cheapestOffer ? (
                        <>
                          <SellerLogo seller={cheapestOffer.seller} size={15} />
                          <span className="min-w-0 flex-1 truncate font-medium">
                            {cheapestOffer.seller.name}
                          </span>
                        </>
                      ) : (
                        <span className="min-w-0 flex-1 truncate">
                          {t.home.shopsAt(num(sellerCount))}
                        </span>
                      )}
                      {extraShops > 0 && (
                        <span className="shrink-0 rounded-full bg-brand-soft px-1.5 py-0.5 text-[10px] leading-none font-bold text-brand-text tabular-nums">
                          +{num(extraShops)}
                        </span>
                      )}
                    </div>
                  </div>
                </article>
              </SlideItem>
            );
          })}
        </SlideTrack>
      </div>
    </section>
  );
}
