import { BRAND_MIN_PRODUCTS, HOME_BRAND_LIMIT, HOME_BRAND_MIN_PRODUCTS, brandRank } from "@/config/brands";
import type { Product, ProductSummary } from "@/types/catalog";
import type { HomeBrandData } from "@/types/home";
import { brandSlug } from "@/utils/url";

export interface BrandGroup {
  slug: string;
  name: string;
  count: number;
}

// স্লাগ ধরে ব্র্যান্ড এক করা (যেমন ASUS + Asus → ASUS); কমোডিটি পণ্যের ব্র্যান্ড নেই, তাই বাদ
export function groupProductBrands(products: readonly Pick<Product, "brand" | "commodity">[]): BrandGroup[] {
  const map = new Map<string, { count: number; variants: Map<string, number> }>();
  for (const product of products) {
    if (product.commodity) continue;
    const slug = brandSlug(product.brand);
    if (!slug) continue;
    const entry = map.get(slug) ?? { count: 0, variants: new Map<string, number>() };
    entry.count++;
    entry.variants.set(product.brand, (entry.variants.get(product.brand) ?? 0) + 1);
    map.set(slug, entry);
  }
  return [...map.entries()].map(([slug, { count, variants }]) => {
    const name = [...variants.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0][0];
    return { slug, name, count };
  });
}

export const groupBrands = (summaries: readonly ProductSummary[]) => groupProductBrands(summaries.map((s) => s.product));

export const byBrandCount = (a: BrandGroup, b: BrandGroup) =>
  b.count - a.count || brandRank(a.slug) - brandRank(b.slug) || a.name.localeCompare(b.name);

export const byBrandPopularity = (a: BrandGroup, b: BrandGroup) =>
  brandRank(a.slug) - brandRank(b.slug) || b.count - a.count || a.name.localeCompare(b.name);

function selectHomeBrandGroups(summaries: readonly ProductSummary[]): BrandGroup[] {
  const all = groupBrands(summaries);
  const rich = all.filter((b) => b.count >= HOME_BRAND_MIN_PRODUCTS).sort(byBrandPopularity);
  if (rich.length >= HOME_BRAND_LIMIT) return rich.slice(0, HOME_BRAND_LIMIT);
  const seen = new Set(rich.map((b) => b.slug));
  const extra = all
    .filter((b) => !seen.has(b.slug) && b.count >= BRAND_MIN_PRODUCTS)
    .sort(byBrandPopularity);
  const merged = [...rich, ...extra];
  if (merged.length >= HOME_BRAND_LIMIT) return merged.slice(0, HOME_BRAND_LIMIT);
  const seenAll = new Set(merged.map((b) => b.slug));
  const rest = all.filter((b) => !seenAll.has(b.slug)).sort(byBrandPopularity);
  return [...merged, ...rest].slice(0, HOME_BRAND_LIMIT);
}

export function pickHomeBrands(summaries: readonly ProductSummary[]): string[] {
  return selectHomeBrandGroups(summaries).map((b) => b.name);
}

export function pickHomeBrandCards(summaries: readonly ProductSummary[]): HomeBrandData[] {
  const groups = selectHomeBrandGroups(summaries);
  const maxOffBySlug = new Map<string, number>();
  for (const s of summaries) {
    if (s.product.commodity) continue;
    const slug = brandSlug(s.product.brand);
    if (!slug || !s.lowest || !s.compareAt || s.compareAt <= s.lowest) continue;
    const off = Math.round(((s.compareAt - s.lowest) / s.compareAt) * 100);
    if (off > (maxOffBySlug.get(slug) ?? 0)) maxOffBySlug.set(slug, off);
  }
  return groups
    .map((b): HomeBrandData => ({ ...b, maxOff: maxOffBySlug.get(b.slug) ?? 0 }))
    .sort((a, b) => b.maxOff - a.maxOff || byBrandPopularity(a, b));
}
