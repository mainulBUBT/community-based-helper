import { ChevronRight, Flame } from "lucide-react";
import Link from "next/link";
import { SellerLogo } from "@/components/seller/SellerLogo";
import type { SiteI18n } from "@/i18n/site";
import type { HomeDiscountGroup } from "@/types/home";
import { formatTaka } from "@/utils/format";
import { DealThumb, formatSaved, itemHref } from "./DealThumb";

export function DealsOfDayShelf({ group, i18n }: { group: HomeDiscountGroup; i18n: SiteI18n }) {
  const { t, num, lang, prefix } = i18n;
  if (!group.items.length) return null;

  const badge = t.home.curated.rangeBadge(num(group.minPct), num(group.maxPct));

  return (
    <section
      id="deals-day"
      className="content-auto scroll-mt-24 overflow-hidden rounded-xl border border-sale/25 bg-surface shadow-soft"
    >
      <div aria-hidden="true" className="h-[3px] w-full bg-gradient-to-r from-sale via-accent to-gold" />

      <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-line-soft bg-gradient-to-r from-sale-soft/75 via-gold-soft/30 to-surface px-4 py-3 md:px-5">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-sale text-white shadow-sm">
            <Flame size={16} aria-hidden="true" />
          </span>
          <div className="flex min-w-0 flex-col">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base leading-tight font-bold text-ink md:text-lg">
                {t.home.curated.dealsOfDayTitle}
              </h2>
              <span className="rounded-xs bg-sale px-1.5 py-0.5 text-[11px] leading-none font-bold text-white tabular-nums">
                {badge}
              </span>
            </div>
            <p className="text-xs text-dim">{t.home.curated.dealsOfDaySub}</p>
          </div>
        </div>

        <Link
          href={`${prefix}/search/?sort=drop`}
          className="inline-flex h-8 shrink-0 items-center gap-0.5 rounded-md border border-sale/25 bg-surface px-3 text-xs font-semibold whitespace-nowrap text-sale shadow-soft transition-colors hover:bg-sale-soft/60 md:text-sm"
        >
          <span>{t.home.seeAllIn(num(group.total))}</span>
          <ChevronRight size={14} aria-hidden="true" />
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-2.5 bg-page/40 p-3 sm:grid-cols-3 md:p-4 lg:grid-cols-6">
        {group.items.map((item) => {
          const { product, lowest, compareAt, sellerCount } = item.card;
          const catLabel = lang === "en" ? item.categoryLabelEn : item.categoryLabel;
          const extra = Math.max(0, sellerCount - 1);

          return (
            <article
              key={product.slug}
              className="group relative flex min-w-0 flex-col overflow-hidden rounded-lg border border-line bg-surface shadow-sm transition-[border-color,box-shadow,transform] hover:-translate-y-0.5 hover:border-sale/40 hover:shadow-lift"
            >
              <div className="relative flex h-[108px] items-center justify-center overflow-hidden border-b border-line-soft bg-white">
                <span className="absolute top-1.5 left-1.5 z-10 rounded-xs bg-sale px-1.5 py-0.5 text-[11px] leading-none font-bold text-white tabular-nums">
                  −{num(item.discountPct)}%
                </span>
                <DealThumb product={product} sizes="(min-width: 1024px) 180px, 44vw" size={240} padding="p-2" />
              </div>

              <div className="flex flex-1 flex-col gap-1 p-2.5">
                <span className="truncate text-[11px] font-semibold text-faint">
                  {catLabel}
                </span>
                <Link
                  href={itemHref(prefix, product.slug, item.variantId)}
                  className="line-clamp-2 min-h-[2.3rem] text-[13px] leading-[1.35] font-semibold text-ink after:absolute after:inset-0 hover:text-brand"
                >
                  {product.name}
                </Link>

                <div className="mt-0.5 flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5">
                  <span className="text-[15px] leading-none font-bold tracking-tight text-ink tabular-nums">
                    {lowest ? formatTaka(lowest, lang) : t.product.noPrice}
                  </span>
                  {compareAt && (
                    <span className="text-[11px] text-faint line-through tabular-nums">
                      {formatTaka(compareAt, lang)}
                    </span>
                  )}
                </div>

                {item.saveAmount > 0 && (
                  <span className="text-[11px] font-semibold text-ok tabular-nums">
                    {t.home.curated.saveBadge(formatSaved(item.saveAmount, lang, formatTaka))}
                  </span>
                )}

                <div className="mt-auto flex items-center gap-1.5 border-t border-line-soft pt-1.5 text-[11px] text-dim">
                  {item.cheapestSeller ? (
                    <>
                      <SellerLogo seller={item.cheapestSeller} size={13} />
                      <span className="min-w-0 flex-1 truncate">{item.cheapestSeller.name}</span>
                    </>
                  ) : (
                    <span className="min-w-0 flex-1 truncate">{t.home.shopsAt(num(sellerCount))}</span>
                  )}
                  {extra > 0 && (
                    <span className="shrink-0 rounded-xs bg-surface-2 px-1 py-0.5 text-[10.5px] leading-none font-bold text-dim tabular-nums">
                      +{num(extra)}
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
