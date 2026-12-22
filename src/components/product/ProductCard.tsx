/* eslint-disable @next/next/no-img-element */
import Link from "@/components/ui/AppLink";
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
  const off = lowest && compareAt ? Math.round(((compareAt - lowest) / compareAt) * 100) : 0;

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-sm border border-line bg-surface shadow-sm transition-[border-color,box-shadow,transform] hover:-translate-y-0.5 hover:border-brand/30 hover:shadow-lift">
      <div className="relative flex aspect-square items-center justify-center bg-white p-4">
        {deal ? (
          <span className="absolute top-2.5 left-2.5 z-10 rounded-xs bg-gold px-1.5 py-0.5 text-[10px] font-bold text-gold-ink">
            {t.home.droppedBy(formatTaka(deal, lang).replace("৳", ""))}
          </span>
        ) : off > 0 ? (
          <span className="absolute top-2.5 left-2.5 z-10 rounded-xs bg-sale px-1.5 py-0.5 text-[10px] font-bold text-white">
            −{num(off)}%
          </span>
        ) : null}
        {category && (
          <span className="absolute top-2.5 left-2.5 z-10 max-w-[calc(100%-1.25rem)] truncate rounded-xs border border-brand/25 bg-brand-soft/95 px-1.5 py-0.5 text-[9.5px] font-bold text-brand-text">
            {category}
          </span>
        )}
        <span className="absolute top-2.5 right-2.5 z-10 opacity-100 transition-opacity md:opacity-0 md:group-hover:opacity-100 md:focus-within:opacity-100">
          <SaveButton slug={product.slug} compact />
        </span>
        {badge && <span className="absolute bottom-2.5 left-2.5 z-10 max-w-[calc(100%-1.25rem)] overflow-hidden">{badge}</span>}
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
              className="absolute inset-0 size-full object-contain p-4 transition-transform duration-300 group-hover:scale-[1.04]"
            />
            <span data-fb-fallback="" style={{ display: "none" }} className="flex size-20 items-center justify-center rounded-md p-2 text-faint">
              <ProductGlyph category={product.category} size={40} />
            </span>
          </>
        ) : (
          <ProductIcon product={product} size="lg" plain />
        )}
      </div>

      <div className="flex flex-1 flex-col border-t border-line-soft p-3">
        <span className="flex min-w-0 items-center gap-1.5">
          <span className="truncate text-[9.5px] font-bold tracking-widest text-faint uppercase">
            {product.brand}
          </span>
          {condition && isReplica(condition) && <span className="shrink-0 rounded-xs bg-surface-2 px-1 text-[10px] font-semibold text-dim">{t.condition.replica}</span>}
        </span>
        <Link
          href={`${prefix}/product/${product.slug}/`}
          className={`mt-1 line-clamp-2 font-semibold text-ink after:absolute after:inset-0 hover:text-brand ${compact ? "text-[11.5px] leading-[1.42]" : "min-h-[2.5rem] text-sm leading-5"}`}
        >
          {product.name}
        </Link>
        <div className="mt-2 flex flex-wrap items-baseline gap-x-2">
          <span className={`font-bold tracking-tight text-ink ${compact ? "text-[13.5px]" : "text-base"}`}>
            {lowest ? formatTaka(lowest, lang) : t.product.noPrice}
          </span>
          {size && !product.name.includes(size) && <span className="text-[11px] font-semibold text-dim">{size}</span>}
          {compareAt && (
            <span className="text-[11px] text-faint line-through">{formatTaka(compareAt, lang)}</span>
          )}
        </div>
        <div className="mt-auto flex min-w-0 items-center gap-1.5 pt-2 text-[11px] whitespace-nowrap text-dim" title={inStock ? t.stock.yes : t.stock.unknown}>
          <span className={`size-1.5 shrink-0 rounded-full ${inStock ? "bg-ok" : "bg-faint"}`} aria-hidden="true" />
          <span className="truncate">{t.product.stores(num(sellerCount))}</span>
        </div>
      </div>
    </article>
  );
}
