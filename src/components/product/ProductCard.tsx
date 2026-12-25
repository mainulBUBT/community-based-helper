/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import type { ReactNode } from "react";
import type { SiteI18n } from "@/i18n/site";
import { SaveButton } from "@/components/product/SaveButton";
import { SellerLogo } from "@/components/seller/SellerLogo";
import type { CardSummary } from "@/types/catalog";
import type { SpotlightSeller } from "@/types/home";
import { isReplica } from "@/utils/categories";
import { formatTaka } from "@/utils/format";
import { responsiveImage } from "@/utils/image";
import { ProductGlyph, ProductIcon } from "./ProductIcon";

const CARD_WIDTHS = [160, 320, 480, 640] as const;
const CARD_SIZES = "(min-width: 1024px) 240px, (min-width: 640px) 30vw, 48vw";

interface ProductCardProps {
  summary: CardSummary;
  i18n: SiteI18n;
  deal?: number | null;
  badge?: ReactNode;
  category?: string;
  compact?: boolean;
  seller?: SpotlightSeller | null;
  showFrom?: boolean;
  loading?: "lazy" | "eager";
}

export function ProductCard({ summary, i18n, deal, badge, category, compact, seller, showFrom, loading = "lazy" }: ProductCardProps) {
  const { t, num, prefix, lang } = i18n;
  const { product, lowest, size, condition, compareAt, inStock, sellerCount } = summary;
  const image = responsiveImage(product.images, 480, CARD_WIDTHS, CARD_SIZES);
  const off = lowest && compareAt && compareAt > lowest ? Math.round(((compareAt - lowest) / compareAt) * 100) : 0;
  const extraShops = Math.max(0, sellerCount - 1);

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-sm border border-line bg-surface shadow-sm transition-[border-color,box-shadow,transform] hover:-translate-y-0.5 hover:border-brand/30 hover:shadow-lift">
      <div className={`relative flex items-center justify-center bg-white ${compact ? "aspect-[10/9] p-3" : "aspect-square p-4"}`}>
        {off > 0 ? (
          <span className={`absolute z-10 rounded-xs bg-sale-soft px-1.5 py-0.5 text-[11px] leading-none font-bold text-sale ring-1 ring-sale/25 tabular-nums ${compact ? "top-2 left-2" : "top-2.5 left-2.5"}`}>
            −{num(off)}%
          </span>
        ) : deal ? (
          <span className={`absolute z-10 rounded-xs bg-sale-soft px-1.5 py-0.5 text-[11px] leading-none font-bold text-sale ring-1 ring-sale/25 tabular-nums ${compact ? "top-2 left-2" : "top-2.5 left-2.5"}`}>
            {t.home.droppedBy(formatTaka(deal, lang).replace("৳", ""))}
          </span>
        ) : null}
        {category && (
          <span className={`absolute z-10 max-w-[calc(100%-1.25rem)] truncate rounded-xs border border-brand/25 bg-brand-soft/95 px-1.5 py-0.5 text-[11px] font-bold text-brand-text ${compact ? "top-2 left-2" : "top-2.5 left-2.5"}`}>
            {category}
          </span>
        )}
        <span className={`absolute z-10 opacity-100 transition-opacity md:opacity-0 md:group-hover:opacity-100 md:focus-within:opacity-100 ${compact ? "top-2 right-2" : "top-2.5 right-2.5"}`}>
          <SaveButton slug={product.slug} compact />
        </span>
        {badge && <span className={`absolute z-10 max-w-[calc(100%-1.25rem)] overflow-hidden ${compact ? "bottom-2 left-2" : "bottom-2.5 left-2.5"}`}>{badge}</span>}
        {image ? (
          <>
            <img
              src={image.src}
              srcSet={image.srcset}
              sizes={image.sizes}
              data-fb={image.fallback}
              width={400}
              height={400}
              alt={product.commodity ? product.name : `${product.brand} ${product.name}`}
              loading={loading}
              decoding="async"
              referrerPolicy="no-referrer"
              className={`absolute inset-0 size-full object-contain transition-transform duration-300 group-hover:scale-[1.04] ${compact ? "p-3" : "p-4"}`}
            />
            <span data-fb-fallback="" style={{ display: "none" }} className="flex size-20 items-center justify-center rounded-md p-2 text-faint">
              <ProductGlyph category={product.category} size={40} />
            </span>
          </>
        ) : (
          <ProductIcon product={product} size="lg" plain />
        )}
      </div>

      <div className={`flex flex-1 flex-col border-t border-line-soft p-3 ${compact ? "gap-0.5" : "gap-1"}`}>
        <span className="flex min-w-0 items-center gap-1.5">
          <span className="truncate text-[11px] font-semibold tracking-wider text-dim uppercase">
            {product.brand}
          </span>
          {condition && isReplica(condition) && <span className="shrink-0 rounded-xs bg-surface-2 px-1 text-[11px] font-semibold text-dim">{t.condition.replica}</span>}
        </span>
        <Link
          href={`${prefix}/product/${product.slug}/`}
          className={`line-clamp-2 font-semibold text-ink transition-colors after:absolute after:inset-0 hover:text-brand-text ${compact ? "min-h-[2.3rem] text-[13px] leading-[1.35]" : "min-h-[2.45rem] text-[13.5px] leading-snug"}`}
        >
          {product.name}
        </Link>
        <div className="flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5 pt-0.5">
          <span className="inline-flex items-baseline gap-1">
            {showFrom && lowest && lang === "en" && (
              <span className="text-[11px] font-medium text-dim">{t.home.priceFrom}</span>
            )}
            <span className={`font-bold tracking-tight text-ink tabular-nums ${compact ? "text-[14.5px] sm:text-[15px]" : "text-[15.5px]"}`}>
              {lowest ? formatTaka(lowest, lang) : t.product.noPrice}
            </span>
            {showFrom && lowest && lang === "bn" && (
              <span className="text-[11px] font-medium text-dim">{t.home.priceFrom}</span>
            )}
          </span>
          {size && !product.name.includes(size) && <span className="text-[11px] font-semibold text-dim">{size}</span>}
          {compareAt && lowest && compareAt > lowest && (
            <span className="text-[11.5px] text-dim line-through tabular-nums">{formatTaka(compareAt, lang)}</span>
          )}
        </div>
        {Boolean(deal) && off > 0 && (
          <span className="text-[11px] leading-snug font-semibold text-sale tabular-nums">
            {t.home.droppedBy(formatTaka(deal!, lang).replace("৳", ""))}
          </span>
        )}
        <div className="mt-auto flex min-w-0 items-center gap-1.5 pt-1.5 text-[11.5px] whitespace-nowrap text-dim" title={inStock ? t.stock.yes : t.stock.unknown}>
          {seller ? (
            <>
              <SellerLogo seller={seller} size={15} />
              <span className="min-w-0 flex-1 truncate font-medium">{seller.name}</span>
              {extraShops > 0 && (
                <span className="shrink-0 rounded-full bg-brand-soft px-1.5 py-0.5 text-[11px] leading-none font-bold text-brand-text ring-1 ring-brand/15 tabular-nums">
                  +{num(extraShops)}
                </span>
              )}
            </>
          ) : (
            <>
              <span className={`size-1.5 shrink-0 rounded-full ${inStock ? "bg-ok" : "bg-faint"}`} aria-hidden="true" />
              <span className="truncate">{t.product.stores(num(sellerCount))}</span>
            </>
          )}
        </div>
      </div>
    </article>
  );
}
