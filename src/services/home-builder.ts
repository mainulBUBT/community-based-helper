import type { CategoryInfo, Offer, OfferView, PricePoint, ProductSummary } from "@/types/catalog";
import type {
  CategoryTileData,
  ComparePickData,
  HomeDealData,
  HomeRowData,
  SpotlightCategory,
  SpotlightData,
} from "@/types/home";
import { byPopularity, byStock, recentDrops, toCardSummary } from "@/utils/catalog";
import { belongsToCategory } from "@/utils/categories";

const ROW_SIZE = 6;
const SPOTLIGHT_SIZE = 12;
const DEAL_SIZE = 20;

// ছবি নেই এমন পণ্য (মরা ছবির লিংক বাদ পড়া) তাকের কার্ডে খালি আইকন হয়ে বসে থাকে — হোমে দেখাই না
const hasImage = (summary: ProductSummary) => (summary.product.images?.length ?? 0) > 0;

const inCategory = (categories: CategoryInfo[], slug: string, summaries: ProductSummary[]) =>
  summaries.filter((s) => belongsToCategory(categories, slug, s.product));

export function buildCategoryTiles(categories: CategoryInfo[], summaries: ProductSummary[]): CategoryTileData[] {
  return categories
    .filter((c) => !c.parent && c.showOnHome !== false)
    .map((c) => {
      const count = inCategory(categories, c.slug, summaries).length;
      return count
        ? { slug: c.slug, name: c.name, nameEn: c.nameEn, icon: c.icon, collection: Boolean(c.collection), count }
        : null;
    })
    .filter((tile): tile is CategoryTileData => tile !== null);
}

export function buildCategoryRows(categories: CategoryInfo[], summaries: ProductSummary[]): HomeRowData[] {
  return categories
    .filter((c) => !c.parent && c.showOnHome !== false)
    .map((c) => {
      const items = inCategory(categories, c.slug, summaries).sort((a, b) => byStock(a, b) || byPopularity(a, b));
      const visible = items.filter(hasImage).slice(0, ROW_SIZE);
      return visible.length
        ? {
            slug: c.slug,
            name: c.name,
            nameEn: c.nameEn,
            total: items.length,
            items: visible.map(toCardSummary),
          }
        : null;
    })
    .filter((row): row is HomeRowData => row !== null);
}

const spotlightRank = (a: ProductSummary, b: ProductSummary) =>
  byStock(a, b) || b.product.popularity + b.sellerCount * 5 - (a.product.popularity + a.sellerCount * 5);

export function buildSpotlight(categories: CategoryInfo[], summaries: ProductSummary[]) {
  const eligible = categories
    .filter((c) => !c.collection && summaries.some((s) => belongsToCategory(categories, c.slug, s.product) && (s.sellerCount ?? 0) >= 3))
    .map((c): { meta: SpotlightCategory; items: ProductSummary[] } => {
      const items = inCategory(categories, c.slug, summaries);
      return { meta: { slug: c.slug, name: c.name, nameEn: c.nameEn, icon: c.icon, total: items.length }, items };
    });
  const data: Record<string, SpotlightData> = Object.fromEntries(
    eligible.map(({ meta, items }) => [
      meta.slug,
      {
        slug: meta.slug,
        total: meta.total,
        items: [...items].filter(hasImage).sort(spotlightRank).slice(0, SPOTLIGHT_SIZE).map(toCardSummary),
      },
    ]),
  );
  return { categories: eligible.map((entry) => entry.meta), data };
}

export function buildDeals(summaries: ProductSummary[], offers: Offer[], history: PricePoint[]): HomeDealData[] {
  const byId = new Map(summaries.map((s) => [s.product.id, s]));
  return recentDrops(summaries, offers, history)
    .flatMap((drop) => {
      const summary = byId.get(drop.productId);
      return summary && hasImage(summary) ? [{ card: toCardSummary(summary), from: drop.from, amount: drop.amount, daysAgo: drop.daysAgo }] : [];
    })
    .slice(0, DEAL_SIZE);
}

export function compactComparePicks(
  picks: { summary: ProductSummary; offers: OfferView[]; sellerTotal: number; variantId: string; variantLabel: string }[],
): ComparePickData[] {
  return picks.map((pick) => ({
    summary: toCardSummary(pick.summary),
    offers: pick.offers.slice(0, 3).map((offer) => ({
      id: offer.id,
      price: offer.price,
      inStock: offer.inStock,
      seller: { id: offer.seller.id, name: offer.seller.name, website: offer.seller.website, logo: offer.seller.logo ?? null },
    })),
    sellerTotal: pick.sellerTotal,
    variantId: pick.variantId,
    variantLabel: pick.variantLabel,
  }));
}
