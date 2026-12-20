/* eslint-disable @next/next/no-img-element */
import { ArrowUpRight, ChevronRight, TrendingUp } from "lucide-react";
import Link from "next/link";
import { ProductGlyph, ProductIcon } from "@/components/product/ProductIcon";
import { SaveButton } from "@/components/product/SaveButton";
import { SellerLogo } from "@/components/seller/SellerLogo";
import type { SiteI18n } from "@/i18n/site";
import type { DiscountTierItem } from "@/types/home";
import { formatTaka } from "@/utils/format";
import { responsiveImage } from "@/utils/image";

const CARD_WIDTHS = [160, 320, 480] as const;

export type DealBadgeTone = "brand" | "gold" | "accent" | "sale";

const BADGE_CLASSES: Record<DealBadgeTone, string> = {
  brand: "bg-brand text-brand-ink",
  gold: "bg-gold text-gold-ink",
  accent: "bg-accent text-white",
  sale: "bg-sale text-white",
};

const HOVER_BORDER: Record<DealBadgeTone, string> = {
  brand: "hover:border-brand/45",
  gold: "hover:border-gold/50",
  accent: "hover:border-accent/45",
  sale: "hover:border-sale/45",
};

function dealHref(prefix: string, slug: string, variantId: string) {
  return variantId ? `${prefix}/product/${slug}/?v=${variantId}` : `${prefix}/product/${slug}/`;
}

function formatSaved(amount: number, lang: "bn" | "en") {
  return formatTaka(amount, lang).replace("৳", "");
}

function cleanSpecLabel(label: string, productName: string) {
  if (!label || label === "Standard" || productName.includes(label)) return null;
  return label;
}

function ProductThumb({
  item,
  sizes,
  padding = "p-2.5",
}: {
  item: DiscountTierItem;
  sizes: string;
  padding?: string;
}) {
  const { product } = item.card;
  const image = responsiveImage(product.images, 320, CARD_WIDTHS, sizes);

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
        width={320}
        height={320}
        alt={product.commodity ? product.name : `${product.brand} ${product.name}`}
        loading="lazy"
        decoding="async"
        referrerPolicy="no-referrer"
        className={`absolute inset-0 size-full object-contain transition-transform duration-300 group-hover:scale-[1.04] ${padding}`}
      />
      <span
        data-fb-fallback=""
        style={{ display: "none" }}
        className="flex size-12 items-center justify-center rounded-xs text-faint"
      >
        <ProductGlyph category={product.category} size={26} />
      </span>
    </>
  );
}

export function ComparisonDealCard({
  item,
  tone = "brand",
  variant = "vertical",
  i18n,
}: {
  item: DiscountTierItem;
  tone?: DealBadgeTone;
  variant?: "vertical" | "horizontal" | "featured";
  i18n: SiteI18n;
}) {
  const { t, num, prefix, lang } = i18n;
  const { card, discountPct, saveAmount, highest, variantId, variantLabel, topOffers } = item;
  const { product, lowest, compareAt, sellerCount } = card;
  const href = dealHref(prefix, product.slug, variantId);
  const cheapest = topOffers[0] ?? null;
  const specLabel = cleanSpecLabel(variantLabel, product.name);
  const extraShops = Math.max(
    0,
    sellerCount - (variant === "featured" ? Math.min(3, topOffers.length) : variant === "horizontal" ? Math.min(2, topOffers.length) : 1),
  );

  // ১. কম্প্যাক্ট হিরো ডিল কার্ড (৪০–৫০% বাম কলাম, ৪/১২) — sharp corners
  if (variant === "featured") {
    const spread = lowest && highest && highest > lowest ? highest - lowest : 0;
    return (
      <article className="group relative flex h-full flex-col overflow-hidden rounded-sm border border-sale/30 bg-surface shadow-sm transition-[border-color,box-shadow] duration-200 hover:border-sale/50 hover:shadow-lift">
        <div className="flex items-center justify-between gap-2 border-b border-sale/15 bg-sale-soft/80 px-3 py-1.5">
          <span className="inline-flex items-center rounded-xs bg-sale px-1.5 py-0.5 text-[10.5px] font-bold text-white tabular-nums">
            −{num(discountPct)}%
          </span>
          {saveAmount > 0 && (
            <span className="rounded-xs bg-surface px-1.5 py-0.5 text-[10.5px] font-bold text-ok ring-1 ring-ok/20 tabular-nums">
              {t.home.discountTiers.saveBadge(formatSaved(saveAmount, lang))}
            </span>
          )}
        </div>

        <div className="relative flex h-40 items-center justify-center bg-white p-3">
          <span className="absolute top-2 right-2 z-10">
            <SaveButton slug={product.slug} compact />
          </span>
          <ProductThumb item={item} sizes="(min-width: 1024px) 320px, 90vw" padding="p-3" />
        </div>

        <div className="flex flex-1 flex-col gap-2 border-t border-line-soft p-3">
          <div>
            <div className="flex items-center gap-1.5 text-[9.5px] font-bold tracking-wider text-faint uppercase">
              <span className="truncate">{product.brand}</span>
              {specLabel && (
                <span className="shrink-0 rounded-xs bg-surface-2 px-1 py-0.5 text-[9px] font-semibold normal-case tracking-normal text-dim">
                  {specLabel}
                </span>
              )}
            </div>
            <Link
              href={href}
              className="mt-0.5 line-clamp-2 text-[14px] leading-snug font-bold text-ink after:absolute after:inset-0 hover:text-brand"
            >
              {product.name}
            </Link>
          </div>

          <div className="flex flex-wrap items-baseline gap-x-2">
            <span className="text-[19px] leading-none font-extrabold tracking-tight text-ink tabular-nums">
              {lowest ? formatTaka(lowest, lang) : t.product.noPrice}
            </span>
            {compareAt && (
              <span className="text-[11.5px] text-faint line-through tabular-nums">
                {formatTaka(compareAt, lang)}
              </span>
            )}
          </div>

          {topOffers.length > 0 && (
            <div className="flex flex-col divide-y divide-line-soft overflow-hidden rounded-xs border border-line-soft bg-page/70">
              {topOffers.slice(0, 3).map((offer, idx) => {
                const isBest = idx === 0;
                const diff = lowest ? offer.price - lowest : 0;
                return (
                  <div
                    key={offer.seller.id}
                    className={`flex items-center gap-2 px-2 py-1.5 text-[11.5px] ${isBest ? "bg-ok-soft/60" : ""}`}
                  >
                    <SellerLogo seller={offer.seller} size={16} />
                    <span className={`min-w-0 flex-1 truncate ${isBest ? "font-semibold text-ink" : "text-dim"}`}>
                      {offer.seller.name}
                    </span>
                    {isBest ? (
                      <span className="shrink-0 rounded-xs bg-ok/15 px-1 py-0.5 text-[9px] font-bold text-ok">
                        {t.product.cheapest}
                      </span>
                    ) : diff > 0 ? (
                      <span className="flex shrink-0 items-center gap-0.5 text-[10px] font-medium text-dim tabular-nums">
                        <TrendingUp size={10} className="text-sale" aria-hidden="true" />
                        +{formatTaka(diff, lang)}
                      </span>
                    ) : null}
                    <span className={`shrink-0 tabular-nums ${isBest ? "font-bold text-ink" : "font-medium text-dim"}`}>
                      {formatTaka(offer.price, lang)}
                    </span>
                  </div>
                );
              })}
            </div>
          )}

          <div className="mt-auto flex items-center justify-between gap-2 pt-0.5">
            <span className="min-w-0 truncate text-[10.5px] text-dim">
              {t.home.compareFound(num(sellerCount))}
              {spread > 0 && (
                <span className="ms-1 text-faint">· {t.home.compareGap(formatTaka(spread, lang))}</span>
              )}
            </span>
            <span className="inline-flex h-7 shrink-0 items-center gap-1 rounded-xs bg-brand px-2.5 text-[11px] font-bold text-brand-ink transition-colors group-hover:bg-brand-hover">
              {t.home.discountTiers.compareBtn}
              <ArrowUpRight size={12} aria-hidden="true" />
            </span>
          </div>
        </div>
      </article>
    );
  }

  // ২. কম্প্যাক্ট পাশাপাশি ২-দোকান তুলনামূলক কার্ড (২০% টপ ৩ ক্যাটাগরি ও ৪০–৫০% ডান কলাম)
  if (variant === "horizontal") {
    const shownOffers = topOffers.slice(0, 2);
    return (
      <article className={`group relative flex h-full gap-2.5 rounded-sm border border-line bg-surface p-2.5 shadow-soft transition-[border-color,box-shadow] duration-200 hover:shadow-lift ${HOVER_BORDER[tone]}`}>
        <div className="relative flex size-[78px] shrink-0 items-center justify-center self-center overflow-hidden rounded-xs bg-white ring-1 ring-line-soft">
          <span className={`absolute top-1 left-1 z-10 rounded-xs px-1 py-0.5 text-[9.5px] leading-none font-bold tabular-nums ${BADGE_CLASSES[tone]}`}>
            −{num(discountPct)}%
          </span>
          <ProductThumb item={item} sizes="78px" padding="p-1.5" />
        </div>

        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <div className="flex items-start justify-between gap-1.5">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1 text-[9.5px] font-bold tracking-wider text-faint uppercase">
                <span className="truncate">{product.brand}</span>
                {specLabel && (
                  <span className="shrink-0 truncate rounded-xs bg-surface-2 px-1 text-[9px] font-semibold normal-case tracking-normal text-dim">
                    {specLabel}
                  </span>
                )}
              </div>
              <Link
                href={href}
                className="mt-0.5 line-clamp-1 text-[12.5px] leading-snug font-semibold text-ink after:absolute after:inset-0 hover:text-brand"
              >
                {product.name}
              </Link>
            </div>
            <span className="relative z-10 shrink-0 opacity-60 transition-opacity group-hover:opacity-100">
              <SaveButton slug={product.slug} compact />
            </span>
          </div>

          <div className="flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5">
            <span className="text-[14.5px] leading-none font-bold tracking-tight text-ink tabular-nums">
              {lowest ? formatTaka(lowest, lang) : t.product.noPrice}
            </span>
            {compareAt && (
              <span className="text-[10.5px] text-faint line-through tabular-nums">
                {formatTaka(compareAt, lang)}
              </span>
            )}
            {saveAmount > 0 && (
              <span className="rounded-xs bg-ok-soft px-1 py-0.5 text-[9.5px] leading-none font-bold text-ok tabular-nums">
                {t.home.discountTiers.saveBadge(formatSaved(saveAmount, lang))}
              </span>
            )}
          </div>

          {shownOffers.length > 0 && (
            <div className="mt-auto flex flex-col gap-0.5 rounded-xs bg-page/80 px-2 py-1">
              {shownOffers.map((offer, idx) => (
                <div key={offer.seller.id} className="flex items-center gap-1.5 text-[10.5px]">
                  <SellerLogo seller={offer.seller} size={13} />
                  <span className={`min-w-0 flex-1 truncate ${idx === 0 ? "font-semibold text-ink" : "text-dim"}`}>
                    {offer.seller.name}
                  </span>
                  <span className={`shrink-0 tabular-nums ${idx === 0 ? "font-bold text-ok" : "text-dim"}`}>
                    {formatTaka(offer.price, lang)}
                  </span>
                </div>
              ))}
              {extraShops > 0 && (
                <span className="text-[9.5px] font-semibold text-brand">
                  {t.home.compareMore(num(extraShops))}
                </span>
              )}
            </div>
          )}
        </div>
      </article>
    );
  }

  // ৩. কমপ্যাক্ট ৬-কলাম কার্ড (১০% ও ৩০% সেকশন) — সাইটের মূল ProductCard-এর সমান মাপ ও শার্প কর্নার
  return (
    <article className={`group relative flex h-full flex-col overflow-hidden rounded-sm border border-line bg-surface shadow-sm transition-[border-color,box-shadow,transform] duration-200 hover:-translate-y-0.5 hover:shadow-lift ${HOVER_BORDER[tone]}`}>
      <div className="relative flex aspect-[4/3] items-center justify-center bg-white p-2.5">
        <span className={`absolute top-2 left-2 z-10 rounded-xs px-1.5 py-0.5 text-[10px] leading-none font-bold tabular-nums ${BADGE_CLASSES[tone]}`}>
          −{num(discountPct)}%
        </span>
        <span className="absolute top-1.5 right-1.5 z-10 opacity-90 transition-opacity md:opacity-0 md:group-hover:opacity-100 md:focus-within:opacity-100">
          <SaveButton slug={product.slug} compact />
        </span>
        <ProductThumb item={item} sizes="(min-width: 1280px) 195px, (min-width: 1024px) 19vw, (min-width: 640px) 30vw, 46vw" padding="p-2.5" />
      </div>

      <div className="flex flex-1 flex-col gap-1 border-t border-line-soft p-2.5">
        <div className="flex min-w-0 items-center gap-1 text-[9.5px] font-bold tracking-wider text-faint uppercase">
          <span className="truncate">{product.brand}</span>
          {specLabel && (
            <span className="shrink-0 truncate rounded-xs bg-surface-2 px-1 text-[8.5px] font-semibold normal-case tracking-normal text-dim">
              {specLabel}
            </span>
          )}
        </div>

        <Link
          href={href}
          className="line-clamp-2 min-h-[2.15rem] text-[12.5px] leading-[1.35] font-semibold text-ink after:absolute after:inset-0 hover:text-brand"
        >
          {product.name}
        </Link>

        <div className="mt-0.5 flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5">
          <span className="text-[14.5px] leading-none font-bold tracking-tight text-ink tabular-nums">
            {lowest ? formatTaka(lowest, lang) : t.product.noPrice}
          </span>
          {compareAt && (
            <span className="text-[10.5px] text-faint line-through tabular-nums">
              {formatTaka(compareAt, lang)}
            </span>
          )}
        </div>

        {saveAmount > 0 && (
          <span className="text-[10px] font-semibold text-ok tabular-nums">
            {t.home.discountTiers.saveBadge(formatSaved(saveAmount, lang))}
          </span>
        )}

        {cheapest && (
          <div className="mt-auto flex items-center gap-1.5 border-t border-line-soft pt-1.5 text-[10.5px]">
            <SellerLogo seller={cheapest.seller} size={14} />
            <span className="min-w-0 flex-1 truncate font-medium text-dim">
              {cheapest.seller.name}
            </span>
            {extraShops > 0 ? (
              <span className="shrink-0 rounded-xs bg-surface-2 px-1 py-0.5 text-[9.5px] leading-none font-bold text-dim tabular-nums">
                +{num(extraShops)}
              </span>
            ) : (
              <ChevronRight size={11} className="shrink-0 text-faint group-hover:text-brand" aria-hidden="true" />
            )}
          </div>
        )}
      </div>
    </article>
  );
}
