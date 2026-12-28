"use client";

import { useEffect, useState } from "react";
import { ProductCard } from "@/components/product/ProductCard";
import { DISCOUNT_GRID_SIZE, DISCOUNT_MIN_PCT } from "@/config/discounts";
import { useI18n } from "@/hooks/useI18n";
import { rotatingUrl } from "@/services/catalog";
import type { RotatingCategoryDeals } from "@/types/home";
import { categoryPath } from "@/utils/url";
import { SeeAllCard, ShelfCornerArt, ShelfHeader } from "./Shelf";

export function RotatingDiscountShelves({ pool }: { pool: RotatingCategoryDeals[] }) {
  const i18n = useI18n();
  const { t, num, lang, prefix } = i18n;
  // SSR এবং প্রথম hydration একই থাকে (pool[0]); অন্য ক্যাটাগরি বাছলে লোড হওয়ার পরেই বদলায় যাতে CLS না হয়
  const [selected, setSelected] = useState<RotatingCategoryDeals | null>(() => pool[0] ?? null);

  useEffect(() => {
    if (pool.length < 2) return;
    const pick = pool[Math.floor(Math.random() * pool.length)];
    if (!pick || pick.slug === pool[0]?.slug) return;
    if (pick.items.length) {
      const id = requestAnimationFrame(() => setSelected(pick));
      return () => cancelAnimationFrame(id);
    }
    const controller = new AbortController();
    fetch(rotatingUrl(pick.slug), { signal: controller.signal })
      .then((res) => (res.ok ? (res.json() as Promise<RotatingCategoryDeals>) : null))
      .then((loaded) => {
        if (loaded?.items.length) setSelected(loaded);
      })
      .catch(() => {});
    return () => controller.abort();
  }, [pool]);

  if (!pool.length) return null;

  const cat = selected ?? pool[0];
  const items = cat.items.slice(0, DISCOUNT_GRID_SIZE);
  if (!items.length) return null;
  const name = lang === "en" ? cat.nameEn : cat.name;
  const href = `${categoryPath(prefix, cat.slug)}?sort=off&minOff=${DISCOUNT_MIN_PCT}&stock=1`;
  const seeAllLabel = t.home.seeAllIn(num(cat.total));

  return (
    <section className="content-auto relative flex flex-col gap-3.5 overflow-hidden rounded-md bg-surface p-3.5 shadow-sm ring-1 ring-line-soft sm:p-4 md:p-5">
      <ShelfCornerArt variant="category" icon={cat.icon} />
      <ShelfHeader
        eyebrow={t.home.rotatingDealsEyebrow(num(cat.maxOff))}
        title={t.home.rotatingDealsTitle(name)}
        lang={lang}
      />

      <div className="relative z-10 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6">
        {items.map((item) => (
          <ProductCard key={item.card.product.slug} summary={item.card} i18n={i18n} showFrom compact />
        ))}
        <SeeAllCard href={href} label={seeAllLabel} subtitle={name} />
      </div>
    </section>
  );
}
