import { ChevronRight, Tag, Zap } from "lucide-react";
import Link from "next/link";
import type { SiteI18n } from "@/i18n/site";
import type { DiscountTierBucket } from "@/types/home";
import { ComparisonDealCard, type DealBadgeTone } from "./ComparisonDealCard";
import { SlideItem } from "./SlideItem";
import { SlideTrack } from "./SlideTrack";

const HEADER_THEME: Record<DealBadgeTone, string> = {
  brand: "bg-gradient-to-r from-[#0f766e] via-[#0d736b] to-[#115e59]",
  gold: "bg-gradient-to-r from-[#b45309] via-[#a84a08] to-[#92400e]",
  accent: "bg-gradient-to-r from-[#c2410c] via-[#b4390b] to-[#9a3412]",
  sale: "bg-gradient-to-r from-[#9f1239] via-[#be123c] to-[#c2410c]",
};

const CTA_THEME: Record<DealBadgeTone, string> = {
  brand: "text-[#0f766e] hover:bg-white/90",
  gold: "text-[#92400e] hover:bg-white/90",
  accent: "text-[#9a3412] hover:bg-white/90",
  sale: "text-[#be123c] hover:bg-white/90",
};

export function DiscountTierShelf({
  id,
  bucket,
  badge,
  title,
  subtitle,
  href,
  tone,
  i18n,
}: {
  id: string;
  bucket: DiscountTierBucket;
  badge: string;
  title: string;
  subtitle: string;
  href: string;
  tone: DealBadgeTone;
  i18n: SiteI18n;
}) {
  const { t, num } = i18n;
  if (!bucket.items.length) return null;

  const Icon = tone === "accent" ? Zap : Tag;

  return (
    <section
      id={id}
      className="content-auto scroll-mt-24 rounded-xl border border-line bg-surface shadow-soft"
    >
      <div className={`relative flex items-center justify-between gap-3 overflow-hidden rounded-t-[11px] px-4 py-3 text-white md:px-5 md:py-3.5 ${HEADER_THEME[tone]}`}>
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -top-10 -right-10 size-36 rounded-full bg-white/10"
        />
        <div className="relative flex min-w-0 items-center gap-2.5 md:gap-3">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-white/15 ring-1 ring-white/25 md:size-9">
            <Icon size={17} aria-hidden="true" />
          </span>
          <div className="flex min-w-0 flex-col gap-0.5">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <h2 className="truncate text-[15px] leading-tight font-bold tracking-tight md:text-[18px]">
                {title}
              </h2>
              <span className="inline-flex shrink-0 items-center rounded-xs bg-white/20 px-1.5 py-0.5 text-[10px] leading-none font-bold text-white ring-1 ring-white/20 tabular-nums">
                {badge}
              </span>
            </div>
            <p className="truncate text-[11.5px] text-white/80 md:text-[12px]">{subtitle}</p>
          </div>
        </div>
        <Link
          href={href}
          className={`relative inline-flex h-8 shrink-0 items-center gap-0.5 rounded-md bg-white px-2.5 text-[11.5px] font-bold whitespace-nowrap shadow-sm transition-colors md:px-3 md:text-[12px] ${CTA_THEME[tone]}`}
        >
          <span className="hidden sm:inline">{t.home.seeAllIn(num(bucket.total))}</span>
          <span className="sm:hidden">{t.common.seeAll}</span>
          <ChevronRight size={14} aria-hidden="true" />
        </Link>
      </div>

      <div className="p-3.5 md:p-5">
        <SlideTrack>
          {bucket.items.map((item) => (
            <SlideItem key={item.card.product.slug}>
              <ComparisonDealCard item={item} tone={tone} variant="vertical" i18n={i18n} />
            </SlideItem>
          ))}
        </SlideTrack>
      </div>
    </section>
  );
}
