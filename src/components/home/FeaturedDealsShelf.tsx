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
      className="content-auto scroll-mt-24 flex flex-col gap-3.5 rounded-md border border-sale/25 bg-gradient-to-br from-sale-soft/55 via-surface to-surface p-4 shadow-sm md:p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-sale/15 pb-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-xs bg-sale text-white">
            <Flame size={16} aria-hidden="true" />
          </span>
          <div className="flex min-w-0 flex-col gap-0.5">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-[16px] leading-tight font-bold tracking-tight text-ink md:text-[18px]">
                {t.home.discountTiers.tier40Title}
              </h2>
              <span className="inline-flex items-center rounded-xs bg-sale px-1.5 py-0.5 text-[10px] font-bold text-white tabular-nums">
                {t.home.discountTiers.tier40Badge}
              </span>
            </div>
            <p className="text-[12px] text-dim">{t.home.discountTiers.tier40Sub}</p>
          </div>
        </div>
        <Link
          href={href}
          className="inline-flex h-7 shrink-0 items-center gap-0.5 rounded-xs border border-sale/30 bg-surface px-2.5 text-[11.5px] font-semibold text-sale transition-colors hover:bg-sale hover:text-white"
        >
          {t.home.seeAllIn(num(bucket.total))}
          <ChevronRight size={13} aria-hidden="true" />
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-2.5 lg:grid-cols-12">
        {hero && (
          <div className="lg:col-span-4">
            <ComparisonDealCard item={hero} tone="sale" variant="featured" i18n={i18n} />
          </div>
        )}
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:col-span-8">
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
