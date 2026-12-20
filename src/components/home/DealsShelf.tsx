/* eslint-disable @next/next/no-img-element */
import { ArrowDownRight, ChevronRight, TrendingDown } from "lucide-react";
import Link from "next/link";
import { ProductGlyph, ProductIcon } from "@/components/product/ProductIcon";
import { SellerLogo } from "@/components/seller/SellerLogo";
import type { SiteI18n } from "@/i18n/site";
import type { HomeDealData } from "@/types/home";
import { formatTaka } from "@/utils/format";
import { responsiveImage } from "@/utils/image";

const DROP_WIDTHS = [128, 256] as const;

function DealThumb({ deal }: { deal: HomeDealData }) {
  const { product } = deal.card;
  const image = responsiveImage(product.images, 256, DROP_WIDTHS, "68px");

  if (!image) {
    return (
      <div className="flex size-full items-center justify-center">
        <ProductIcon product={product} size="md" plain />
      </div>
    );
  }

  return (
    <>
      <img
        src={image.src}
        srcSet={image.srcset}
        sizes={image.sizes}
        data-fb={image.fallback}
        width={160}
        height={160}
        alt={product.commodity ? product.name : `${product.brand} ${product.name}`}
        loading="lazy"
        decoding="async"
        referrerPolicy="no-referrer"
        className="absolute inset-0 size-full object-contain p-1.5 transition-transform duration-300 group-hover:scale-[1.05]"
      />
      <span
        data-fb-fallback=""
        style={{ display: "none" }}
        className="flex size-10 items-center justify-center text-faint"
      >
        <ProductGlyph category={product.category} size={24} />
      </span>
    </>
  );
}

export function DealsShelf({
  deals,
  i18n,
}: {
  deals: HomeDealData[];
  interval?: number;
  i18n: SiteI18n;
}) {
  const { t, num, lang, prefix } = i18n;
  if (!deals.length) return null;

  const shown = deals.slice(0, 8);

  return (
    <section
      id="deals-7d"
      className="content-auto scroll-mt-24 flex flex-col gap-3.5 rounded-md border border-ok/25 bg-gradient-to-br from-ok-soft/45 via-surface to-surface p-4 shadow-sm md:p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ok/15 pb-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-xs bg-ok text-white">
            <TrendingDown size={16} aria-hidden="true" />
          </span>
          <div className="flex min-w-0 flex-col gap-0.5">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-[16px] leading-tight font-bold tracking-tight text-ink md:text-[18px]">
                {t.home.drops}
              </h2>
              <span className="inline-flex items-center gap-1 rounded-xs bg-ok-soft px-1.5 py-0.5 text-[10px] font-bold text-ok ring-1 ring-ok/20">
                <span className="size-1.5 rounded-full bg-ok" aria-hidden="true" />
                {t.home.dropsEyebrow}
              </span>
            </div>
            <p className="text-[12px] text-dim">{t.home.dropsSub}</p>
          </div>
        </div>

        <Link
          href={`${prefix}/search/?sort=drop`}
          className="inline-flex h-7 shrink-0 items-center gap-0.5 rounded-xs border border-ok/25 bg-surface px-2.5 text-[11.5px] font-semibold text-ok transition-colors hover:bg-ok hover:text-white"
        >
          {t.home.seeAllIn(num(deals.length))}
          <ChevronRight size={13} aria-hidden="true" />
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {shown.map((deal) => {
          const { card, from, amount, daysAgo, discountPct, variantId, cheapestOffer } = deal;
          const { product, lowest, sellerCount } = card;
          const href = variantId
            ? `${prefix}/product/${product.slug}/?v=${variantId}`
            : `${prefix}/product/${product.slug}/`;
          const isToday = daysAgo === 0;

          return (
            <article
              key={product.slug}
              className="group relative flex gap-2.5 rounded-sm border border-line bg-surface p-2 shadow-soft transition-[border-color,box-shadow] duration-200 hover:border-ok/45 hover:shadow-lift"
            >
              <div className="relative flex size-[68px] shrink-0 items-center justify-center self-center overflow-hidden rounded-xs bg-white ring-1 ring-line-soft">
                {discountPct > 0 && (
                  <span className="absolute top-1 left-1 z-10 rounded-xs bg-ok px-1 py-0.5 text-[9px] leading-none font-bold text-white tabular-nums">
                    −{num(discountPct)}%
                  </span>
                )}
                <DealThumb deal={deal} />
              </div>

              <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                <div className="flex items-center justify-between gap-1.5">
                  <span className="truncate text-[9.5px] font-bold tracking-wider text-faint uppercase">
                    {product.brand}
                  </span>
                  <span
                    className={`inline-flex shrink-0 items-center gap-1 rounded-xs px-1 py-0.5 text-[9.5px] leading-none font-bold ${
                      isToday ? "bg-ok-soft text-ok" : "bg-surface-2 text-dim"
                    }`}
                  >
                    {isToday && <span className="size-1 rounded-full bg-ok" aria-hidden="true" />}
                    {t.home.droppedWhen(daysAgo, num(daysAgo))}
                  </span>
                </div>

                <Link
                  href={href}
                  className="line-clamp-1 text-[12.5px] leading-snug font-semibold text-ink after:absolute after:inset-0 hover:text-ok"
                >
                  {product.name}
                </Link>

                <div className="mt-0.5 flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5">
                  <span className="text-[14px] leading-none font-bold tracking-tight text-ink tabular-nums">
                    {lowest ? formatTaka(lowest, lang) : t.product.noPrice}
                  </span>
                  <span className="text-[10px] text-faint line-through tabular-nums">
                    {formatTaka(from, lang)}
                  </span>
                  <span className="inline-flex items-center gap-0.5 rounded-xs bg-ok-soft px-1 py-0.5 text-[9.5px] leading-none font-bold text-ok tabular-nums">
                    <ArrowDownRight size={10} strokeWidth={2.5} aria-hidden="true" />
                    {formatTaka(amount, lang)}
                  </span>
                </div>

                <div className="mt-auto flex items-center gap-1.5 border-t border-line-soft pt-1 text-[10px]">
                  {cheapestOffer ? (
                    <>
                      <SellerLogo seller={cheapestOffer.seller} size={13} />
                      <span className="min-w-0 flex-1 truncate font-medium text-dim">
                        {cheapestOffer.seller.name}
                      </span>
                    </>
                  ) : (
                    <span className="min-w-0 flex-1 truncate text-dim">
                      {t.home.shopsAt(num(sellerCount))}
                    </span>
                  )}
                  {sellerCount > 1 && (
                    <span className="shrink-0 rounded-xs bg-surface-2 px-1 py-0.5 text-[9px] leading-none font-bold text-dim tabular-nums">
                      {t.home.discountTiers.shopCount(num(sellerCount))}
                    </span>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
