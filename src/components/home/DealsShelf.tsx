import { Clock } from "lucide-react";
import { ProductCard } from "@/components/product/ProductCard";
import { DISCOUNT_GRID_SIZE } from "@/config/discounts";
import type { SiteI18n } from "@/i18n/site";
import type { HomeDealData } from "@/types/home";
import { SeeAllCard, ShelfCornerArt, ShelfHeader } from "./Shelf";

export function DealsShelf({ deals, i18n }: { deals: HomeDealData[]; i18n: SiteI18n }) {
  const { t, num, lang, prefix } = i18n;
  if (!deals.length) return null;

  const href = `${prefix}/search/?sort=drop&dropped=1`;
  const seeAllLabel = t.home.seeAllIn(num(deals.length));
  const items = deals.slice(0, DISCOUNT_GRID_SIZE);

  return (
    <section className="content-auto relative flex flex-col gap-3.5 overflow-hidden rounded-md bg-surface p-3.5 shadow-sm ring-1 ring-line-soft sm:p-4 md:p-5">
      <ShelfCornerArt variant="drop" />
      <ShelfHeader
        eyebrow={t.home.dropsEyebrow}
        title={t.home.drops}
        lang={lang}
      />

      <div className="relative z-10 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6">
        {items.map(({ card, from, amount, daysAgo }) => (
          <ProductCard
            key={card.product.slug}
            summary={{ ...card, compareAt: from }}
            i18n={i18n}
            deal={amount}
            showFrom
            compact
            badge={
              <span
                className={`inline-flex items-center gap-1 rounded-xs px-2 py-0.5 text-xs leading-none font-semibold ring-1 ${
                  daysAgo === 0
                    ? "bg-gold-soft text-gold-text ring-gold/30"
                    : "bg-surface-2/95 text-dim ring-line"
                }`}
              >
                {daysAgo === 0 ? (
                  <span className="size-1.5 rounded-full bg-gold" aria-hidden="true" />
                ) : (
                  <Clock size={11} className="shrink-0" aria-hidden="true" />
                )}
                {t.home.droppedWhen(daysAgo, num(daysAgo))}
              </span>
            }
          />
        ))}
        <SeeAllCard href={href} label={seeAllLabel} subtitle={t.home.drops} />
      </div>
    </section>
  );
}
