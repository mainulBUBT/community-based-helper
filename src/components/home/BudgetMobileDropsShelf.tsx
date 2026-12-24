import { ArrowDownRight, ChevronRight, Smartphone, TrendingDown } from "lucide-react";
import Link from "next/link";
import { SellerLogo } from "@/components/seller/SellerLogo";
import type { SiteI18n } from "@/i18n/site";
import type { HomeDealData, HomeDiscountGroup } from "@/types/home";
import { formatTaka } from "@/utils/format";
import { categoryPath } from "@/utils/url";
import { DealThumb, itemHref } from "./DealThumb";

export function BudgetMobileDropsShelf({
  budgetMobiles,
  drops,
  i18n,
}: {
  budgetMobiles: HomeDiscountGroup;
  drops: HomeDealData[];
  i18n: SiteI18n;
}) {
  const { t, num, lang, prefix } = i18n;
  if (!budgetMobiles.items.length && !drops.length) return null;

  const mobBadge = t.home.curated.rangeBadge(num(budgetMobiles.minPct), num(budgetMobiles.maxPct));
  const dropList = drops.slice(0, 5);

  return (
    <section
      id="deals-mobile-drops"
      className="content-auto scroll-mt-24 overflow-hidden rounded-xl border border-line bg-surface shadow-soft"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12">
        <div className="flex flex-col gap-3 p-3.5 md:p-4 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-2.5">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-accent text-white shadow-sm">
                <Smartphone size={16} aria-hidden="true" />
              </span>
              <div className="flex min-w-0 flex-col">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-base leading-tight font-bold text-ink md:text-lg">
                    {t.home.curated.budgetMobilesTitle}
                  </h2>
                  {budgetMobiles.maxPct > 0 && (
                    <span className="rounded-xs bg-accent-soft px-1.5 py-0.5 text-[11px] leading-none font-bold text-accent tabular-nums">
                      {mobBadge}
                    </span>
                  )}
                </div>
                <p className="text-xs text-dim">{t.home.curated.budgetMobilesSub}</p>
              </div>
            </div>

            <Link
              href={`${categoryPath(prefix, "mobile")}under-30000/`}
              className="inline-flex h-8 shrink-0 items-center gap-0.5 rounded-md border border-line bg-surface px-2.5 text-xs font-semibold whitespace-nowrap text-accent transition-colors hover:bg-accent-soft/60"
            >
              <span>{t.home.seeAllIn(num(budgetMobiles.total))}</span>
              <ChevronRight size={14} aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
            {budgetMobiles.items.map((item) => {
              const { product, lowest, compareAt, sellerCount } = item.card;
              return (
                <article
                  key={product.slug}
                  className="group relative flex min-w-0 flex-col overflow-hidden rounded-lg border border-line bg-surface p-2.5 shadow-sm transition-[border-color,box-shadow,transform] hover:-translate-y-0.5 hover:border-accent/40 hover:shadow-lift"
                >
                  <div className="flex h-24 items-center justify-center overflow-hidden rounded-md bg-white">
                    <DealThumb product={product} sizes="(min-width: 1024px) 160px, 42vw" size={200} padding="p-1.5" />
                  </div>

                  <div className="mt-2 flex flex-1 flex-col gap-0.5">
                    <span className="truncate text-[11px] font-semibold text-faint uppercase">
                      {product.brand}
                    </span>
                    <Link
                      href={itemHref(prefix, product.slug, item.variantId)}
                      className="line-clamp-1 text-[13px] leading-snug font-semibold text-ink after:absolute after:inset-0 hover:text-brand"
                    >
                      {product.name}
                    </Link>

                    <div className="mt-0.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
                      <span className="text-[14.5px] leading-none font-bold tracking-tight text-ink tabular-nums">
                        {lowest ? formatTaka(lowest, lang) : t.product.noPrice}
                      </span>
                      <span className="rounded-xs bg-accent-soft px-1.5 py-0.5 text-[11px] leading-none font-bold text-accent tabular-nums">
                        −{num(item.discountPct)}%
                      </span>
                    </div>

                    <div className="mt-auto flex items-center justify-between gap-1 pt-1 text-[11px] text-dim">
                      {compareAt && (
                        <span className="truncate text-faint line-through tabular-nums">
                          {formatTaka(compareAt, lang)}
                        </span>
                      )}
                      <span className="ms-auto flex shrink-0 items-center gap-1">
                        {item.cheapestSeller && <SellerLogo seller={item.cheapestSeller} size={12} />}
                        <span className="tabular-nums">{num(sellerCount)}</span>
                      </span>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>

        <div className="flex flex-col border-t border-line-soft bg-gradient-to-b from-ok-soft/45 via-surface to-surface p-3.5 md:p-4 lg:col-span-5 lg:border-t-0 lg:border-l">
          <div className="mb-2.5 flex items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-2">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-ok text-white shadow-sm">
                <TrendingDown size={16} aria-hidden="true" />
              </span>
              <div className="flex min-w-0 flex-col">
                <h3 className="truncate text-base leading-tight font-bold text-ink">
                  {t.home.curated.dropsShortTitle}
                </h3>
                <p className="truncate text-xs text-dim">{t.home.curated.dropsShortSub}</p>
              </div>
            </div>

            <Link
              href={`${prefix}/search/?sort=drop`}
              className="inline-flex h-8 shrink-0 items-center gap-0.5 text-xs font-semibold whitespace-nowrap text-ok hover:underline"
            >
              <span>{t.common.seeAll}</span>
              <ChevronRight size={14} aria-hidden="true" />
            </Link>
          </div>

          <div className="flex flex-1 flex-col divide-y divide-line-soft overflow-hidden rounded-lg border border-line-soft bg-surface">
            {dropList.map(({ card, from, amount, daysAgo }) => {
              const { product, lowest } = card;
              const isToday = daysAgo === 0;
              return (
                <article
                  key={product.slug}
                  className="group relative flex flex-1 items-center gap-2.5 px-3 py-2 transition-colors hover:bg-ok-soft/30"
                >
                  <div className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-md border border-line-soft bg-white">
                    <DealThumb product={product} sizes="48px" size={120} padding="p-1" />
                  </div>

                  <div className="flex min-w-0 flex-1 flex-col">
                    <Link
                      href={`${prefix}/product/${product.slug}/`}
                      className="line-clamp-1 text-[13px] leading-snug font-semibold text-ink after:absolute after:inset-0 hover:text-brand"
                    >
                      {product.brand} {product.name}
                    </Link>
                    <div className="flex flex-wrap items-baseline gap-x-1.5">
                      <span className="text-[14px] font-bold text-ink tabular-nums">
                        {lowest ? formatTaka(lowest, lang) : t.product.noPrice}
                      </span>
                      <span className="text-[11px] text-faint line-through tabular-nums">
                        {formatTaka(from, lang)}
                      </span>
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-col items-end gap-0.5">
                    <span className="inline-flex items-center gap-0.5 rounded-xs bg-ok-soft px-1.5 py-0.5 text-[11px] leading-none font-bold text-ok tabular-nums">
                      <ArrowDownRight size={11} strokeWidth={2.5} aria-hidden="true" />
                      {formatTaka(amount, lang)}
                    </span>
                    <span className={`text-[11px] leading-none ${isToday ? "font-semibold text-ok" : "text-faint"}`}>
                      {t.home.droppedWhen(daysAgo, num(daysAgo))}
                    </span>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
