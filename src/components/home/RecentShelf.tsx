"use client";

import { ProductCard } from "@/components/product/ProductCard";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { useI18n } from "@/hooks/useI18n";
import { useRecentlyViewed } from "@/hooks/useRecentlyViewed";
import { Shelf } from "./Shelf";
import { SlideItem } from "./SlideItem";
import { SlideTrack } from "./SlideTrack";

export function RecentShelf() {
  const i18n = useI18n();
  const { t } = i18n;
  const viewed = useRecentlyViewed();
  const items = viewed.flatMap((v) => (v.card ? [v.card] : []));
  if (!items.length) return null;

  return (
    <Shelf className="content-auto">
      <SectionHeader title={t.home.recent} subtitle={t.home.recentSub} />
      <SlideTrack>
        {items.map((summary) => (
          <SlideItem key={summary.product.slug}>
            <ProductCard summary={summary} i18n={i18n} />
          </SlideItem>
        ))}
      </SlideTrack>
    </Shelf>
  );
}
