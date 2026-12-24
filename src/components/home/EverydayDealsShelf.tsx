import { ChevronRight, ShoppingBag } from "lucide-react";
import Link from "next/link";
import type { SiteI18n } from "@/i18n/site";
import type { HomeDiscountGroup } from "@/types/home";
import { formatTaka } from "@/utils/format";
import { DealThumb, itemHref } from "./DealThumb";

export function EverydayDealsShelf({ group, i18n }: { group: HomeDiscountGroup; i18n: SiteI18n }) {
  const { t, num, lang, prefix } = i18n;
  if (!group.items.length) return null;

  const badge = t.home.curated.rangeBadge(num(group.minPct), num(group.maxPct));

  return (
    <section id="deals-everyday" className="content-auto scroll-mt-24 flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2.5 px-0.5">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-gold text-gold-ink shadow-sm">
            <ShoppingBag size={16} aria-hidden="true" />
          </span>
          <div className="flex min-w-0 flex-col">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base leading-tight font-bold text-ink md:text-lg">
                {t.home.curated.everydayTitle}
              </h2>
              <span className="rounded-xs bg-gold-soft px-1.5 py-0.5 text-[11px] leading-none font-bold text-gold-text tabular-nums">
                {badge}
              </span>
            </div>
            <p className="text-xs text-dim">{t.home.curated.everydaySub}</p>
          </div>
        </div>

        <Link
          href={`${prefix}/search/?sort=drop`}
          className="inline-flex h-8 shrink-0 items-center gap-0.5 rounded-md border border-line bg-surface px-3 text-xs font-semibold whitespace-nowrap text-gold-text shadow-soft transition-colors hover:bg-gold-soft/60 md:text-sm"
        >
          <span>{t.home.seeAllIn(num(group.total))}</span>
          <ChevronRight size={14} aria-hidden="true" />
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
        {group.items.map((item) => {
          const { product, lowest, compareAt } = item.card;
          const catLabel = lang === "en" ? item.categoryLabelEn : item.categoryLabel;

          return (
            <article
              key={product.slug}
              className="group relative flex min-w-0 items-center gap-2.5 overflow-hidden rounded-lg border border-line bg-surface p-2.5 shadow-sm transition-[border-color,box-shadow,transform] hover:-translate-y-0.5 hover:border-gold/45 hover:shadow-lift"
            >
              <div className="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-md border border-line-soft bg-white">
                <DealThumb product={product} sizes="64px" size={160} padding="p-1" />
              </div>

              <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                <div className="flex items-center justify-between gap-1.5">
                  <span className="truncate text-[11px] font-medium text-faint">{catLabel}</span>
                  <span className="shrink-0 rounded-xs bg-gold-soft px-1.5 py-0.5 text-[11px] leading-none font-bold text-gold-text tabular-nums">
                    −{num(item.discountPct)}%
                  </span>
                </div>

                <Link
                  href={itemHref(prefix, product.slug, item.variantId)}
                  className="line-clamp-1 text-[13px] leading-snug font-semibold text-ink after:absolute after:inset-0 hover:text-brand"
                >
                  {product.name}
                </Link>

                <div className="flex flex-wrap items-baseline gap-x-1.5">
                  <span className="text-[14.5px] leading-none font-bold tracking-tight text-ink tabular-nums">
                    {lowest ? formatTaka(lowest, lang) : t.product.noPrice}
                  </span>
                  {compareAt && (
                    <span className="text-[11px] text-faint line-through tabular-nums">
                      {formatTaka(compareAt, lang)}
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
