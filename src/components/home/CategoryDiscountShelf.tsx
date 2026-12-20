"use client";

import { ChevronRight, Layers } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { CategoryIcon } from "@/components/product/CategoryIcon";
import { useI18n } from "@/hooks/useI18n";
import type { DiscountTierCategoryData } from "@/types/home";
import { categoryPath } from "@/utils/url";
import { ComparisonDealCard } from "./ComparisonDealCard";

export function CategoryDiscountShelf({
  categories,
}: {
  categories: DiscountTierCategoryData[];
}) {
  const i18n = useI18n();
  const { t, num, lang, prefix } = i18n;
  const [active, setActive] = useState(categories[0]?.slug ?? "");

  if (!categories.length) return null;

  const current = categories.find((c) => c.slug === active) ?? categories[0];

  return (
    <section
      id="deals-20"
      className="content-auto scroll-mt-24 flex flex-col gap-3.5 rounded-md border border-gold/25 bg-gradient-to-b from-gold-soft/35 via-surface to-surface p-4 shadow-sm md:p-5"
    >
      <div className="flex flex-col gap-3 border-b border-line-soft pb-3 md:flex-row md:items-center md:justify-between">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-xs bg-gold text-gold-ink">
            <Layers size={16} aria-hidden="true" />
          </span>
          <div className="flex min-w-0 flex-col gap-0.5">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-[16px] leading-tight font-bold tracking-tight text-ink md:text-[18px]">
                {t.home.discountTiers.tier20Title}
              </h2>
              <span className="inline-flex items-center rounded-xs bg-gold-soft px-1.5 py-0.5 text-[10px] font-bold text-gold-text tabular-nums">
                {t.home.discountTiers.tier20Badge}
              </span>
            </div>
            <p className="text-[12px] text-dim">{t.home.discountTiers.tier20Sub}</p>
          </div>
        </div>

        <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto">
          {categories.map((cat) => {
            const selected = cat.slug === current.slug;
            return (
              <button
                key={cat.slug}
                type="button"
                aria-pressed={selected}
                onClick={() => setActive(cat.slug)}
                className={`inline-flex h-8 shrink-0 items-center gap-1.5 rounded-xs border px-2.5 text-[12px] font-semibold transition-colors ${
                  selected
                    ? "border-gold bg-gold text-gold-ink"
                    : "border-line bg-surface text-ink hover:border-gold/50 hover:bg-gold-soft/40"
                }`}
              >
                <CategoryIcon name={cat.icon} size={13} />
                <span>{lang === "en" ? cat.nameEn : cat.name}</span>
                <span
                  className={`rounded-xs px-1 py-0.5 text-[9.5px] leading-none font-bold tabular-nums ${
                    selected ? "bg-black/15 text-gold-ink" : "bg-surface-2 text-dim"
                  }`}
                >
                  {num(cat.total)}
                </span>
              </button>
            );
          })}
          <Link
            href={categoryPath(prefix, current.slug)}
            className="inline-flex h-8 shrink-0 items-center gap-0.5 rounded-xs border border-line bg-surface px-2.5 text-[11.5px] font-semibold text-ink transition-colors hover:border-brand hover:text-brand"
          >
            {t.common.seeAll}
            <ChevronRight size={13} aria-hidden="true" />
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2 xl:grid-cols-3">
        {current.items.map((item) => (
          <ComparisonDealCard
            key={item.card.product.slug}
            item={item}
            tone="gold"
            variant="horizontal"
            i18n={i18n}
          />
        ))}
      </div>
    </section>
  );
}
