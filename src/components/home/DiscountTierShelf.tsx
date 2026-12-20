import { ChevronRight, Tag, Zap } from "lucide-react";
import Link from "next/link";
import type { SiteI18n } from "@/i18n/site";
import type { DiscountTierBucket } from "@/types/home";
import { ComparisonDealCard, type DealBadgeTone } from "./ComparisonDealCard";
import { SlideItem } from "./SlideItem";
import { SlideTrack } from "./SlideTrack";

const ICON_BG: Record<DealBadgeTone, string> = {
  brand: "bg-brand-soft text-brand",
  gold: "bg-gold-soft text-gold-text",
  accent: "bg-accent-soft text-accent",
  sale: "bg-sale-soft text-sale",
};

const CHIP_STYLES: Record<DealBadgeTone, string> = {
  brand: "bg-brand-soft text-brand-text",
  gold: "bg-gold-soft text-gold-text",
  accent: "bg-accent-soft text-accent",
  sale: "bg-sale-soft text-sale",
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
    <section id={id} className="content-auto scroll-mt-24 flex flex-col gap-3.5 rounded-md border border-line bg-surface p-4 shadow-sm md:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line-soft pb-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className={`flex size-8 shrink-0 items-center justify-center rounded-xs ${ICON_BG[tone]}`}>
            <Icon size={16} aria-hidden="true" />
          </span>
          <div className="flex min-w-0 flex-col gap-0.5">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-[16px] leading-tight font-bold tracking-tight text-ink md:text-[18px]">
                {title}
              </h2>
              <span className={`inline-flex items-center rounded-xs px-1.5 py-0.5 text-[10px] font-bold tabular-nums ${CHIP_STYLES[tone]}`}>
                {badge}
              </span>
            </div>
            <p className="text-[12px] text-dim">{subtitle}</p>
          </div>
        </div>
        <Link
          href={href}
          className="inline-flex h-7 shrink-0 items-center gap-0.5 rounded-xs border border-line bg-page/70 px-2.5 text-[11.5px] font-semibold text-ink transition-colors hover:border-brand hover:text-brand"
        >
          {t.home.seeAllIn(num(bucket.total))}
          <ChevronRight size={13} aria-hidden="true" />
        </Link>
      </div>

      <SlideTrack>
        {bucket.items.map((item) => (
          <SlideItem key={item.card.product.slug}>
            <ComparisonDealCard item={item} tone={tone} variant="vertical" i18n={i18n} />
          </SlideItem>
        ))}
      </SlideTrack>
    </section>
  );
}
