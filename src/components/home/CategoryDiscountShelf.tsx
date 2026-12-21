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
      className="content-auto scroll-mt-24 overflow-hidden rounded-xl border border-line bg-surface shadow-soft"
    >
      <div className="relative flex items-center justify-between gap-3 overflow-hidden bg-gradient-to-r from-[#b45309] via-[#a84a08] to-[#92400e] px-4 py-3 text-white md:px-5 md:py-3.5">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -top-10 -right-10 size-36 rounded-full bg-white/10"
        />
        <div className="relative flex min-w-0 items-center gap-2.5 md:gap-3">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-white/15 ring-1 ring-white/25 md:size-9">
            <Layers size={17} aria-hidden="true" />
          </span>
          <div className="flex min-w-0 flex-col gap-0.5">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <h2 className="truncate text-[15px] leading-tight font-bold tracking-tight md:text-[18px]">
                {t.home.discountTiers.tier20Title}
              </h2>
              <span className="inline-flex shrink-0 items-center rounded-xs bg-white/20 px-1.5 py-0.5 text-[10px] leading-none font-bold text-white ring-1 ring-white/20 tabular-nums">
                {t.home.discountTiers.tier20Badge}
              </span>
            </div>
            <p className="truncate text-[11.5px] text-white/80 md:text-[12px]">{t.home.discountTiers.tier20Sub}</p>
          </div>
        </div>
        <Link
          href={categoryPath(prefix, current.slug)}
          className="relative inline-flex h-8 shrink-0 items-center gap-0.5 rounded-md bg-white px-2.5 text-[11.5px] font-bold whitespace-nowrap text-[#92400e] shadow-sm transition-colors hover:bg-white/90 md:px-3 md:text-[12px]"
        >
          {t.common.seeAll}
          <ChevronRight size={14} aria-hidden="true" />
        </Link>
      </div>

      <div className="no-scrollbar flex items-center gap-2 overflow-x-auto border-b border-line-soft bg-surface-2/45 px-4 py-2.5 md:px-5">
        {categories.map((cat) => {
          const selected = cat.slug === current.slug;
          return (
            <button
              key={cat.slug}
              type="button"
              aria-pressed={selected}
              onClick={() => setActive(cat.slug)}
              className={`inline-flex h-8 shrink-0 items-center gap-1.5 rounded-md border px-3 text-[12px] font-semibold transition-colors ${
                selected
                  ? "border-[#b45309] bg-[#b45309] text-white shadow-sm"
                  : "border-line bg-surface text-ink hover:border-[#b45309]/45 hover:text-[#92400e]"
              }`}
            >
              <CategoryIcon name={cat.icon} size={13} />
              <span>{lang === "en" ? cat.nameEn : cat.name}</span>
              <span
                className={`rounded-xs px-1 py-0.5 text-[10px] leading-none font-bold tabular-nums ${
                  selected ? "bg-white/20 text-white" : "bg-surface-2 text-dim"
                }`}
              >
                {num(cat.total)}
              </span>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-2.5 p-3.5 md:grid-cols-2 md:gap-3 md:p-5 xl:grid-cols-3">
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
