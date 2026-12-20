import { ProductCard } from "@/components/product/ProductCard";
import { SectionHeader } from "@/components/ui/SectionHeader";
import type { SiteI18n } from "@/i18n/site";
import type { HomeDealData } from "@/types/home";
import { SectionEyebrow, Shelf } from "./Shelf";
import { SlideItem } from "./SlideItem";
import { SlideTrack } from "./SlideTrack";

// নিজে নিজে সরে, আবার হাতেও: মোবাইলে সোয়াইপ, ডেস্কটপে মাউসে টেনে বা তীর চেপে, দুই দিকেই
export function DealsShelf({ deals, interval, i18n }: { deals: HomeDealData[]; interval: number; i18n: SiteI18n }) {
  const { t, num } = i18n;
  if (!deals.length) return null;

  return (
    <Shelf className="content-auto">
      <div className="flex flex-col gap-3">
        <SectionEyebrow>{t.home.dropsEyebrow}</SectionEyebrow>
        <SectionHeader title={t.home.drops} subtitle={t.home.dropsSub} />
      </div>
      <SlideTrack interval={interval}>
        {deals.map(({ card, from, amount, daysAgo }) => (
          <SlideItem key={card.product.slug}>
            <ProductCard
              summary={{ ...card, compareAt: from }}
              i18n={i18n}
              deal={amount}
              badge={<span className="rounded-xs bg-surface/95 px-1.5 py-0.5 text-[10px] font-bold text-ink ring-1 ring-line">{t.home.droppedWhen(daysAgo, num(daysAgo))}</span>}
            />
          </SlideItem>
        ))}
      </SlideTrack>
    </Shelf>
  );
}
