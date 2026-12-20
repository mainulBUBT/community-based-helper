"use client";

import { Badge } from "@/components/ui/Badge";
import { useI18n } from "@/hooks/useI18n";
import type { Alternative } from "@/types/catalog";
import { ProductCard } from "./ProductCard";

export function AlternativeCard({ alternative }: { alternative: Alternative }) {
  const i18n = useI18n();
  const { t } = i18n;
  const label = alternative.specLabel || t.product.similarType;
  return <ProductCard summary={alternative.summary} i18n={i18n} badge={<Badge tone="neutral">{label}</Badge>} />;
}
