import { ChevronRight, Clock } from "lucide-react";
import Link from "next/link";
import { ProductCard } from "@/components/product/ProductCard";
import type { SiteI18n } from "@/i18n/site";
import type { HomeDealData } from "@/types/home";
import { SectionEyebrow } from "./Shelf";
import { SlideItem } from "./SlideItem";
import { SlideTrack } from "./SlideTrack";

// নিজে নিজে সরে, আবার হাতেও: মোবাইলে সোয়াইপ, ডেস্কটপে মাউসে টেনে বা তীর চেপে, দুই দিকেই
export function DealsShelf({ deals, interval, i18n }: { deals: HomeDealData[]; interval: number; i18n: SiteI18n }) {
  const { t, num, lang, prefix } = i18n;
  if (!deals.length) return null;

  return (
    <section className="content-auto flex flex-col gap-3.5 rounded-md bg-surface p-3.5 shadow-sm ring-1 ring-line-soft sm:p-4 md:p-5">
      <div className="flex items-center justify-between gap-3 border-b border-line-soft/70 pb-2.5">
        <div className="flex min-w-0 flex-1 flex-col items-start gap-1.5">
          <SectionEyebrow>{t.home.dropsEyebrow}</SectionEyebrow>
          <h2
            className={`leading-snug font-bold text-ink ${
              lang === "en"
                ? "text-[15.5px] tracking-[0.04em] uppercase sm:text-[17px] md:text-[19px]"
                : "text-[17px] sm:text-[19px] md:text-[22px]"
            }`}
          >
            {t.home.drops}
          </h2>
        </div>

        <Link
          href={`${prefix}/search/?sort=drop`}
          className="inline-flex h-8 shrink-0 items-center gap-0.5 rounded-md border border-brand/25 bg-brand-soft/60 px-2.5 text-[12px] font-semibold whitespace-nowrap text-brand-text transition-colors hover:border-brand hover:bg-brand-soft sm:h-9 sm:gap-1 sm:px-3.5 sm:text-[13px]"
        >
          <span>{t.home.seeAllIn(num(deals.length))}</span>
          <ChevronRight size={14} className="sm:size-[15px]" aria-hidden="true" />
        </Link>
      </div>

      <SlideTrack interval={interval}>
        {deals.map(({ card, from, amount, daysAgo, cheapestSeller }) => (
          <SlideItem key={card.product.slug}>
            <ProductCard
              summary={{ ...card, compareAt: from }}
              i18n={i18n}
              deal={amount}
              seller={cheapestSeller}
              showFrom
              compact
              badge={
                <span
                  className={`inline-flex items-center gap-1 rounded-xs px-1.5 py-0.5 text-[11px] leading-none font-semibold ring-1 ${
                    daysAgo === 0
                      ? "bg-gold-soft text-gold-text ring-gold/30"
                      : "bg-surface-2/95 text-dim ring-line"
                  }`}
                >
                  {daysAgo === 0 ? (
                    <span className="size-1.5 rounded-full bg-gold" aria-hidden="true" />
                  ) : (
                    <Clock size={10} className="shrink-0" aria-hidden="true" />
                  )}
                  {t.home.droppedWhen(daysAgo, num(daysAgo))}
                </span>
              }
            />
          </SlideItem>
        ))}
      </SlideTrack>
    </section>
  );
}
