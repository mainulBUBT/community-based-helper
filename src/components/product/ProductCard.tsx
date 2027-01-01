/* eslint-disable @next/next/no-img-element */
import Link from "@/components/ui/Link";
import type { ReactNode } from "react";
import { SaveButton } from "@/components/product/SaveButton";
import { SellerAvatarStack } from "@/components/seller/SellerAvatarStack";
import { SellerLogo } from "@/components/seller/SellerLogo";
import type { SiteI18n } from "@/i18n/site";
import type { CardSummary } from "@/types/catalog";
import type { SpotlightSeller } from "@/types/home";
import { discountPercent } from "@/utils/catalog";
import { isReplica } from "@/utils/categories";
import { formatTaka } from "@/utils/format";
import { responsiveImage } from "@/utils/image";
import { ProductGlyph, ProductIcon } from "./ProductIcon";
import { ProductPrice } from "./ProductPrice";

const CARD_WIDTHS = [160, 320, 480, 640] as const;
const CARD_SIZES = "(min-width: 1280px) 220px, (min-width: 1024px) 24vw, (min-width: 640px) 32vw, 50vw";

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
  const { product, lowest, size, condition, compareAt, inStock, sellerCount, sellers } = summary;
  const image = responsiveImage(product.images, 480, CARD_WIDTHS, CARD_SIZES);
  const off = discountPercent(summary);
  const extraShops = Math.max(0, sellerCount - 1);
  const sizeLabel = size && !product.name.includes(size) ? size : null;

  return (
    <article className="group relative flex h-full min-w-0 flex-col overflow-hidden rounded-sm border border-line bg-surface shadow-sm transition-[border-color,box-shadow,transform] hover:-translate-y-0.5 hover:border-brand/30 hover:shadow-lift">
      <div className="relative flex aspect-square items-center justify-center bg-white p-4">
        {off > 0 ? (
          <span className={`absolute z-10 rounded-xs bg-sale-soft px-2 py-0.5 text-xs leading-none font-bold text-sale ring-1 ring-sale/25 tabular-nums ${compact ? "top-2 left-2" : "top-2.5 left-2.5"}`}>
            −{num(off)}%
          </span>
        ) : deal ? (
          <span className={`absolute z-10 rounded-xs bg-sale-soft px-2 py-0.5 text-xs leading-none font-bold text-sale ring-1 ring-sale/25 tabular-nums ${compact ? "top-2 left-2" : "top-2.5 left-2.5"}`}>
            {t.home.droppedBy(formatTaka(deal, lang).replace("৳", ""))}
          </span>
        ) : null}
        {category && off === 0 && !deal && (
          <span className={`absolute z-10 max-w-[calc(100%-3.5rem)] truncate rounded-xs border border-brand/25 bg-brand-soft/95 px-2 py-0.5 text-xs font-bold text-brand-text ${compact ? "top-2 left-2" : "top-2.5 left-2.5"}`}>
            {category}
          </span>
        )}
        <span className={`absolute z-10 ${compact ? "top-2 right-2" : "top-2.5 right-2.5"}`}>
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
              className="absolute inset-0 size-full overflow-hidden object-contain p-4 text-transparent transition-transform duration-300 group-hover:scale-[1.04]"
            />
            <span data-fb-fallback="" style={{ display: "none" }} className="flex size-20 items-center justify-center rounded-md p-2 text-faint">
              <ProductGlyph category={product.category} size={44} />
            </span>
          </>
        ) : (
          <ProductIcon product={product} size="lg" plain />
        )}
      </div>

      <div className="flex flex-1 flex-col gap-1 border-t border-line-soft p-3">
        <span className="flex min-h-[1.25rem] min-w-0 items-center justify-between gap-1.5">
          <span className="flex min-w-0 items-center gap-1.5">
            <span className="truncate text-xs leading-tight font-semibold tracking-wide text-dim uppercase">
              {product.brand}
            </span>
            {condition && isReplica(condition) && <span className="shrink-0 rounded-xs bg-surface-2 px-1.5 text-xs font-semibold text-dim">{t.condition.replica}</span>}
          </span>
          {sizeLabel && (
            <span className="shrink-0 rounded-xs bg-surface-2 px-1.5 py-0.5 text-[11px] leading-tight font-semibold text-dim tabular-nums">
              {sizeLabel}
            </span>
          )}
        </span>
        <Link
          href={`${prefix}/product/${product.slug}/`}
          className="line-clamp-2 min-h-[2.5rem] text-sm leading-5 font-semibold text-ink transition-colors after:absolute after:inset-0 hover:text-brand-text"
        >
          {product.name}
        </Link>
        <div className="min-h-[1.5rem] pt-0.5">
          <ProductPrice
            lowest={lowest}
            compareAt={compareAt}
            showFrom={showFrom}
            i18n={i18n}
            priceClassName="text-base"
          />
        </div>
        {Boolean(deal) && off > 0 && (
          <span className="text-[12px] leading-snug font-semibold text-sale tabular-nums">
            {t.home.droppedBy(formatTaka(deal!, lang).replace("৳", ""))}
          </span>
        )}
        <div className="mt-auto flex min-w-0 items-center gap-1.5 pt-1.5" title={inStock ? t.stock.yes : t.stock.unknown}>
          {seller ? (
            <>
              <SellerLogo seller={seller} size={16} loading={loading} plain />
              <span className="min-w-0 flex-1 truncate text-[12px] font-medium text-dim">{seller.name}</span>
              {extraShops > 0 && (
                <span className="shrink-0 rounded-full bg-brand-soft px-1.5 py-0.5 text-[11px] leading-tight font-bold text-brand-text ring-1 ring-brand/15 tabular-nums">
                  +{num(extraShops)}
                </span>
              )}
            </>
          ) : (
            <SellerAvatarStack sellers={sellers} total={sellerCount} lang={lang} size={20} inStock={inStock} loading={loading} />
          )}
        </div>
      </div>
    </article>
  );
}
