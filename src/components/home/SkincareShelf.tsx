import { ChevronRight, Sparkles } from "lucide-react";
import Link from "next/link";
import { SellerLogo } from "@/components/seller/SellerLogo";
import type { SiteI18n } from "@/i18n/site";
import type { HomeDiscountGroup } from "@/types/home";
import { formatTaka } from "@/utils/format";
import { categoryPath } from "@/utils/url";
import { DealThumb, itemHref } from "./DealThumb";

export function SkincareShelf({ group, i18n }: { group: HomeDiscountGroup; i18n: SiteI18n }) {
  const { t, num, lang, prefix } = i18n;
  if (!group.items.length) return null;

  const badge = t.home.curated.rangeBadge(num(group.minPct), num(group.maxPct));

  return (
    <section
      id="deals-skincare"
      className="content-auto scroll-mt-24 overflow-hidden rounded-xl border border-cta/20 bg-gradient-to-br from-sale-soft/55 via-surface to-gold-soft/20 p-3.5 shadow-soft md:p-4"
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-cta text-cta-ink shadow-sm">
            <Sparkles size={16} aria-hidden="true" />
          </span>
          <div className="flex min-w-0 flex-col">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base leading-tight font-bold text-ink md:text-lg">
                {t.home.curated.skincareTitle}
              </h2>
              <span className="rounded-xs bg-cta/10 px-1.5 py-0.5 text-[11px] leading-none font-bold text-cta tabular-nums">
                {badge}
              </span>
            </div>
            <p className="text-xs text-dim">{t.home.curated.skincareSub}</p>
          </div>
        </div>

        <Link
          href={categoryPath(prefix, "skincare")}
          className="inline-flex h-8 shrink-0 items-center gap-0.5 rounded-md border border-cta/25 bg-surface px-3 text-xs font-semibold whitespace-nowrap text-cta shadow-soft transition-colors hover:bg-sale-soft/70 md:text-sm"
        >
          <span>{t.home.seeAllIn(num(group.total))}</span>
          <ChevronRight size={14} aria-hidden="true" />
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
        {group.items.map((item) => {
          const { product, lowest, compareAt, sellerCount } = item.card;
          return (
            <article
              key={product.slug}
              className="group relative flex min-w-0 flex-col overflow-hidden rounded-lg border border-line bg-surface p-2.5 shadow-sm transition-[border-color,box-shadow,transform] hover:-translate-y-0.5 hover:border-cta/40 hover:shadow-lift"
            >
              <div className="flex h-24 items-center justify-center overflow-hidden rounded-md bg-white">
                <DealThumb product={product} sizes="(min-width: 1024px) 170px, 44vw" size={200} padding="p-1.5" />
              </div>

              <div className="mt-2 flex flex-1 flex-col gap-0.5">
                <span className="truncate text-[11px] font-bold tracking-wider text-faint uppercase">
                  {product.brand}
                </span>
                <Link
                  href={itemHref(prefix, product.slug, item.variantId)}
                  className="line-clamp-2 min-h-[2.3rem] text-[13px] leading-[1.35] font-semibold text-ink after:absolute after:inset-0 hover:text-cta"
                >
                  {product.name}
                </Link>

                <div className="mt-0.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
                  <span className="text-[14.5px] leading-none font-bold tracking-tight text-ink tabular-nums">
                    {lowest ? formatTaka(lowest, lang) : t.product.noPrice}
                  </span>
                  <span className="rounded-xs bg-sale-soft px-1.5 py-0.5 text-[11px] leading-none font-bold text-cta tabular-nums">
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
    </section>
  );
}
