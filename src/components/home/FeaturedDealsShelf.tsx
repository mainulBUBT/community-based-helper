import { ChevronRight, Flame } from "lucide-react";
import Link from "next/link";
import type { SiteI18n } from "@/i18n/site";
import type { DiscountTierBucket } from "@/types/home";
import { ComparisonDealCard } from "./ComparisonDealCard";

export function FeaturedDealsShelf({
  bucket,
  href,
  i18n,
}: {
  bucket: DiscountTierBucket;
  href: string;
  i18n: SiteI18n;
}) {
  const { t, num } = i18n;
  if (!bucket.items.length) return null;

  const [hero, ...rest] = bucket.items;

  return (
    <section
      id="deals-40"
      className="content-auto scroll-mt-24 overflow-hidden rounded-xl border border-sale/25 bg-surface shadow-lift"
    >
      <div className="relative flex items-center justify-between gap-3 overflow-hidden bg-gradient-to-r from-[#9f1239] via-[#be123c] to-[#c2410c] px-4 py-3 text-white md:px-5 md:py-3.5">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -top-12 -right-8 size-40 rounded-full bg-white/10"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-14 right-24 size-28 rounded-full bg-[#fbbf24]/20"
        />
        <div className="relative flex min-w-0 items-center gap-2.5 md:gap-3">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-white/15 ring-1 ring-white/25 md:size-9">
            <Flame size={17} aria-hidden="true" />
          </span>
          <div className="flex min-w-0 flex-col gap-0.5">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <h2 className="truncate text-[15px] leading-tight font-bold tracking-tight md:text-[18px]">
                {t.home.discountTiers.tier40Title}
              </h2>
              <span className="inline-flex shrink-0 items-center rounded-xs bg-[#fef3c7] px-1.5 py-0.5 text-[10px] leading-none font-bold text-[#92400e] tabular-nums">
                {t.home.discountTiers.tier40Badge}
              </span>
            </div>
            <p className="truncate text-[11.5px] text-white/85 md:text-[12px]">{t.home.discountTiers.tier40Sub}</p>
          </div>
        </div>
        <Link
          href={href}
          className="relative inline-flex h-8 shrink-0 items-center gap-0.5 rounded-md bg-white px-2.5 text-[11.5px] font-bold whitespace-nowrap text-[#be123c] shadow-sm transition-colors hover:bg-white/90 md:px-3 md:text-[12px]"
        >
          <span className="hidden sm:inline">{t.home.seeAllIn(num(bucket.total))}</span>
          <span className="sm:hidden">{t.common.seeAll}</span>
          <ChevronRight size={14} aria-hidden="true" />
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-3 p-3.5 md:p-5 lg:grid-cols-12">
        {hero && (
          <div className="lg:col-span-4">
            <ComparisonDealCard item={hero} tone="sale" variant="featured" i18n={i18n} />
          </div>
        )}
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 md:gap-3 lg:col-span-8">
          {rest.slice(0, 6).map((item) => (
            <ComparisonDealCard
              key={item.card.product.slug}
              item={item}
              tone="sale"
              variant="horizontal"
              i18n={i18n}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
