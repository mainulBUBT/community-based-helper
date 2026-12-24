/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import type { ReactNode } from "react";
import type { SiteI18n } from "@/i18n/site";
import { SaveButton } from "@/components/product/SaveButton";
import type { CardSummary } from "@/types/catalog";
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
  loading?: "lazy" | "eager";
}

export function ProductCard({ summary, i18n, deal, badge, category, compact, loading = "lazy" }: ProductCardProps) {
  const { t, num, prefix, lang } = i18n;
  const { product, lowest, size, condition, compareAt, inStock, sellerCount } = summary;
  const image = responsiveImage(product.images, 480, CARD_WIDTHS, CARD_SIZES);
  const off = lowest && compareAt && compareAt > lowest ? Math.round(((compareAt - lowest) / compareAt) * 100) : 0;

  return (
    <article className="group relative flex h-full min-w-0 flex-col overflow-hidden rounded-lg border border-line bg-surface shadow-soft transition-[border-color,box-shadow,transform] duration-200 hover:-translate-y-0.5 hover:border-brand/40 hover:shadow-lift">
      <div className="relative flex aspect-square items-center justify-center overflow-hidden bg-white p-2.5 sm:p-3.5">
        {deal ? (
          <span className="absolute top-1.5 left-1.5 z-10 rounded-sm bg-sale-soft px-1.5 py-0.5 text-[9.5px] leading-none font-bold text-sale ring-1 ring-sale/25 shadow-soft tabular-nums sm:top-2 sm:left-2 sm:text-[10.5px]">
            {t.home.droppedBy(formatTaka(deal, lang).replace("৳", ""))}
          </span>
        ) : off > 0 ? (
          <span className="absolute top-1.5 left-1.5 z-10 rounded-sm bg-sale-soft px-1.5 py-0.5 text-[9.5px] leading-none font-bold text-sale ring-1 ring-sale/25 shadow-soft tabular-nums sm:top-2 sm:left-2 sm:text-[10.5px]">
            −{num(off)}%
          </span>
        ) : category ? (
          <span className="absolute top-1.5 left-1.5 z-10 max-w-[calc(100%-2.5rem)] truncate rounded-sm bg-brand-soft px-1.5 py-0.5 text-[9.5px] leading-none font-bold text-brand-text sm:top-2 sm:left-2 sm:text-[10px]">
            {category}
          </span>
        ) : null}
        <span className="absolute top-1.5 right-1.5 z-10 opacity-90 transition-opacity sm:top-2 sm:right-2 md:opacity-0 md:group-hover:opacity-100 md:focus-within:opacity-100">
          <SaveButton slug={product.slug} compact />
        </span>
        {badge && <span className="absolute bottom-1.5 left-1.5 z-10 max-w-[calc(100%-0.75rem)] overflow-hidden sm:bottom-2 sm:left-2">{badge}</span>}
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
              className="size-full max-h-full max-w-full object-contain transition-transform duration-300 group-hover:scale-[1.06]"
            />
            <span data-fb-fallback="" style={{ display: "none" }} className="flex size-16 items-center justify-center rounded-md p-2 text-faint">
              <ProductGlyph category={product.category} size={36} />
            </span>
          </>
        ) : (
          <ProductIcon product={product} size="lg" plain />
        )}
      </div>

      <div className="flex flex-1 flex-col border-t border-line-soft p-2.5 sm:p-3">
        <span className="flex min-w-0 items-center gap-1.5">
          <span className="truncate text-[10px] font-semibold tracking-wider text-dim uppercase">
            {product.brand}
          </span>
          {condition && isReplica(condition) && (
            <span className="shrink-0 rounded-xs bg-surface-2 px-1 text-[9.5px] font-semibold text-dim">
              {t.condition.replica}
            </span>
          )}
        </span>

        <Link
          href={`${prefix}/product/${product.slug}/`}
          className={`mt-1 line-clamp-2 font-semibold text-ink after:absolute after:inset-0 hover:text-brand ${
            compact ? "min-h-[2.1rem] text-[12px] leading-[1.35]" : "min-h-[2.2rem] text-[12px] leading-[1.35] sm:min-h-[2.3rem] sm:text-[13px]"
          }`}
        >
          {product.name}
        </Link>

        <div className="mt-1.5 flex flex-col gap-0.5 sm:mt-2">
          <div className="flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5">
            <span className={`leading-none font-bold tracking-tight text-ink tabular-nums ${compact ? "text-[13px] sm:text-[14px]" : "text-[14px] sm:text-[16px]"}`}>
              {lowest ? formatTaka(lowest, lang) : t.product.noPrice}
            </span>
            {size && !product.name.includes(size) && (
              <span className="text-[10px] font-medium text-dim sm:text-[10.5px]">{size}</span>
            )}
          </div>
          {compareAt && lowest && compareAt > lowest ? (
            <span className="text-[10.5px] leading-tight text-dim line-through tabular-nums sm:text-[11px]">
              {formatTaka(compareAt, lang)}
            </span>
          ) : null}
        </div>

        <div
          className="mt-auto flex min-w-0 items-center gap-1.5 pt-2 text-[10.5px] whitespace-nowrap text-dim sm:pt-2.5 sm:text-[11px]"
          title={inStock ? t.stock.yes : t.stock.unknown}
        >
          <span className={`size-1.5 shrink-0 rounded-full ${inStock ? "bg-ok" : "bg-faint"}`} aria-hidden="true" />
          <span className="truncate">{t.product.stores(num(sellerCount))}</span>
        </div>
      </div>
    </article>
  );
}
