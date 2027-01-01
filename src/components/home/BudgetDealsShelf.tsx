/* eslint-disable @next/next/no-img-element */
import { ArrowRight } from "lucide-react";
import Link from "@/components/ui/Link";
import { ProductGlyph } from "@/components/product/ProductIcon";
import { ProductPrice } from "@/components/product/ProductPrice";
import { SaveButton } from "@/components/product/SaveButton";
import { SellerAvatarStack } from "@/components/seller/SellerAvatarStack";
import type { SiteI18n } from "@/i18n/site";
import type { DiscountItem, DiscountShelfData } from "@/types/home";
import { formatTaka } from "@/utils/format";
import { responsiveImage } from "@/utils/image";
import { HorizontalCardMeta, ShelfCornerArt, ShelfHeader } from "./Shelf";

const HERO_WIDTHS = [240, 480] as const;
const ROW_WIDTHS = [96, 192] as const;

function BudgetThumb({
  item,
  featured = false,
}: {
  item: DiscountItem;
  featured?: boolean;
}) {
  const { product } = item.card;
  const image = responsiveImage(
    product.images,
    featured ? 480 : 192,
    featured ? HERO_WIDTHS : ROW_WIDTHS,
    featured ? "(min-width: 1024px) 320px, 144px" : "92px",
  );
  const alt = product.commodity ? product.name : `${product.brand} ${product.name}`;

  if (!image) {
    return (
      <span className="flex size-full items-center justify-center text-faint">
        <ProductGlyph category={product.category} size={featured ? 44 : 26} />
      </span>
    );
  }

  return (
    <>
      <img
        src={image.src}
        srcSet={image.srcset}
        sizes={image.sizes}
        data-fb={image.fallback}
        width={featured ? 320 : 92}
        height={featured ? 220 : 92}
        alt={alt}
        loading="lazy"
        decoding="async"
        referrerPolicy="no-referrer"
        className="size-full overflow-hidden object-contain text-transparent transition-transform duration-300 group-hover:scale-105"
      />
      <span
        data-fb-fallback=""
        style={{ display: "none" }}
        className="flex size-12 items-center justify-center text-faint"
      >
        <ProductGlyph category={product.category} size={featured ? 38 : 24} />
      </span>
    </>
  );
}

function FeaturedBudgetCard({
  item,
  i18n,
}: {
  item: DiscountItem;
  i18n: SiteI18n;
}) {
  const { t, num, lang, prefix } = i18n;

  return (
    <article className="group relative flex flex-1 flex-row items-center gap-3.5 rounded-md bg-surface/90 p-3.5 shadow-soft ring-1 ring-line-soft/70 backdrop-blur-[2px] transition-[box-shadow,background-color] hover:bg-surface hover:shadow-lift sm:flex-col sm:items-stretch sm:gap-3 lg:p-4">
      <div className="relative flex size-28 shrink-0 items-center justify-center overflow-hidden rounded-md bg-white p-2 shadow-soft ring-1 ring-line-soft/60 min-[380px]:size-32 sm:aspect-[5/4] sm:size-auto sm:max-h-[195px] sm:w-full sm:p-2.5">
        <span className="absolute top-2 left-2 z-10 rounded-xs bg-sale-soft px-2 py-0.5 text-xs leading-none font-bold text-sale ring-1 ring-sale/25 tabular-nums">
          −{num(item.offPct)}%
        </span>
        <span className="absolute top-2 right-2 z-10">
          <SaveButton slug={item.card.product.slug} compact />
        </span>
        <BudgetThumb item={item} featured />
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-1.5 min-[500px]:max-sm:grid min-[500px]:max-sm:grid-cols-[minmax(0,1fr)_auto] min-[500px]:max-sm:items-center min-[500px]:max-sm:gap-x-4 min-[500px]:max-sm:gap-y-1">
        <div className="flex items-center justify-between gap-2 min-[500px]:max-sm:col-start-1 min-[500px]:max-sm:row-start-1">
          <span className="truncate text-xs font-semibold text-brand-text">
            {lang === "en" ? item.categoryNameEn : item.categoryName}
          </span>
          <span className="shrink-0 rounded-xs bg-ok-soft px-2 py-0.5 text-xs leading-none font-bold text-ok tabular-nums min-[500px]:max-sm:hidden">
            {t.home.saveAmount(formatTaka(item.save, lang))}
          </span>
        </div>

        <Link
          href={`${prefix}/product/${item.card.product.slug}/`}
          className="line-clamp-2 text-[15px] leading-snug font-bold text-ink transition-colors after:absolute after:inset-0 hover:text-brand-text sm:text-[16px] min-[500px]:max-sm:col-start-1 min-[500px]:max-sm:row-start-2"
        >
          {item.card.product.name}
        </Link>

        <div className="flex flex-col items-start gap-1 min-[500px]:max-sm:col-start-2 min-[500px]:max-sm:row-span-3 min-[500px]:max-sm:row-start-1 min-[500px]:max-sm:items-end min-[500px]:max-sm:text-right">
          <span className="hidden shrink-0 rounded-xs bg-ok-soft px-2 py-0.5 text-xs leading-none font-bold text-ok tabular-nums min-[500px]:max-sm:inline-flex">
            {t.home.saveAmount(formatTaka(item.save, lang))}
          </span>
          <ProductPrice
            lowest={item.card.lowest}
            compareAt={item.card.compareAt}
            showFrom
            i18n={i18n}
            priceClassName="text-[18px] sm:text-[19px]"
            className="min-[500px]:max-sm:justify-end min-[500px]:max-sm:text-right"
          />
        </div>

        <div className="mt-auto pt-0.5 min-[500px]:max-sm:col-start-1 min-[500px]:max-sm:row-start-3 min-[500px]:max-sm:mt-0">
          <SellerAvatarStack
            sellers={item.card.sellers}
            total={item.card.sellerCount}
            lang={lang}
            size={20}
            inStock={item.card.inStock}
          />
        </div>
      </div>
    </article>
  );
}

export function BudgetDealsShelf({
  eyebrow,
  title,
  href,
  shelf,
  i18n,
}: {
  eyebrow: string;
  title: string;
  href: string;
  shelf: DiscountShelfData;
  i18n: SiteI18n;
}) {
  const { t, num, lang, prefix } = i18n;
  if (!shelf.items.length) return null;

  const featured = shelf.items.slice(0, 2);
  const rows = shelf.items.slice(featured.length);
  const seeAllLabel = t.home.seeAllIn(num(shelf.total));

  return (
    <section className="content-auto relative flex flex-col gap-3.5 overflow-hidden rounded-lg bg-gradient-to-br from-sale-soft via-accent-soft/75 to-gold-soft/65 p-3.5 shadow-lift ring-1 ring-sale/15 sm:p-4 md:p-5">
      <ShelfCornerArt variant="tag" />
      <ShelfHeader
        eyebrow={eyebrow}
        title={title}
        lang={lang}
        className="border-sale/15"
      />

      <div className={`relative z-10 grid gap-4 ${rows.length > 0 ? "lg:grid-cols-[minmax(0,320px)_minmax(0,1fr)] lg:gap-5 xl:grid-cols-[minmax(0,360px)_minmax(0,1fr)]" : ""}`}>
        <div className="flex flex-col gap-3">
          <div className="grid flex-1 gap-3 sm:grid-cols-2 lg:grid-cols-1">
            {featured.map((item) => (
              <FeaturedBudgetCard key={item.card.product.slug} item={item} i18n={i18n} />
            ))}
          </div>

          <Link
            href={href}
            className="flex items-center justify-between rounded-md border border-sale/15 bg-surface/85 px-4 py-3 text-[13.5px] font-bold text-sale shadow-soft transition-colors hover:bg-surface lg:px-5"
          >
            <span>{seeAllLabel}</span>
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>

        {rows.length > 0 && (
        <ol className="flex min-w-0 flex-col justify-between divide-y divide-line-soft rounded-md bg-surface/92 px-2.5 py-1 shadow-soft ring-1 ring-line-soft/70 backdrop-blur-[2px] sm:px-3.5">
          {rows.map((item) => {
            const { product, lowest, compareAt, inStock, sellerCount } = item.card;
            return (
              <li key={product.slug} className="min-w-0 flex-1">
                <article className="group relative flex h-full items-center gap-3 rounded-sm px-1 py-3 transition-colors hover:bg-surface-2/65 sm:gap-3.5 sm:px-2">
                  <div className="relative flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-sm border border-line-soft bg-white p-1 sm:size-[88px] lg:size-[92px]">
                    <BudgetThumb item={item} />
                  </div>

                  <HorizontalCardMeta
                    kicker={
                      <span className="inline-flex rounded-xs bg-surface-2 px-2 py-0.5 text-xs leading-none font-medium text-dim">
                        {lang === "en" ? item.categoryNameEn : item.categoryName}
                      </span>
                    }
                    title={
                      <Link
                        href={`${prefix}/product/${product.slug}/`}
                        className="line-clamp-2 text-sm leading-snug font-semibold text-ink transition-colors after:absolute after:inset-0 group-hover:text-brand-text sm:text-[15px]"
                      >
                        {product.name}
                      </Link>
                    }
                    offPct={item.offPct}
                    offLabel={`−${num(item.offPct)}%`}
                    price={
                      <ProductPrice
                        lowest={lowest}
                        compareAt={compareAt}
                        showFrom
                        i18n={i18n}
                        priceClassName="text-base @min-[310px]:text-[17px]"
                        className="@min-[310px]:justify-end @min-[310px]:text-right"
                      />
                    }
                    footer={
                      <SellerAvatarStack
                        sellers={item.card.sellers}
                        total={sellerCount}
                        lang={lang}
                        size={20}
                        inStock={inStock}
                      />
                    }
                  />
                  <SaveButton slug={product.slug} compact className="self-start sm:self-center" />
                </article>
              </li>
            );
          })}
        </ol>
        )}
      </div>
    </section>
  );
}
