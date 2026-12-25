import type { CategoryInfo, Offer, OfferView, PricePoint, ProductSummary, Seller } from "@/types/catalog";
import type {
  CategoryTileData,
  ComparePickData,
  HomeDealData,
  HomeRowData,
  SpotlightCategory,
  SpotlightData,
  SpotlightItem,
  SpotlightSeller,
} from "@/types/home";
import { byPopularity, byStock, recentDrops, toCardSummary } from "@/utils/catalog";
import { belongsToCategory } from "@/utils/categories";

const ROW_SIZE = 6;
const SPOTLIGHT_SIZE = 12;
const DEAL_SIZE = 20;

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
      return items.length
        ? {
            slug: c.slug,
            name: c.name,
            nameEn: c.nameEn,
            total: items.length,
            items: items.slice(0, ROW_SIZE).map(toCardSummary),
          }
        : null;
    })
    .filter((row): row is HomeRowData => row !== null);
}

const spotlightRank = (a: ProductSummary, b: ProductSummary) =>
  byStock(a, b) || b.product.popularity + b.sellerCount * 5 - (a.product.popularity + a.sellerCount * 5);

function makeCheapestSellerLookup(summaries: ProductSummary[], offers: Offer[], sellers: Seller[]) {
  const sellerById = new Map(sellers.map((s) => [s.id, s]));
  const variantToProduct = new Map(
    summaries.flatMap((s) => s.product.variants.map((v) => [v.id, s.product.id] as const)),
  );
  const offersByProduct = new Map<string, Offer[]>();
  for (const offer of offers) {
    if (offer.published === false) continue;
    const productId = variantToProduct.get(offer.variantId);
    if (!productId || !sellerById.has(offer.sellerId)) continue;
    const list = offersByProduct.get(productId);
    if (list) list.push(offer);
    else offersByProduct.set(productId, [offer]);
  }
  return (productId: string): SpotlightSeller | null => {
    const list = offersByProduct.get(productId);
    if (!list?.length) return null;
    const inStock = list.filter((o) => o.inStock !== false);
    const pool = inStock.length ? inStock : list;
    let best = pool[0];
    for (let i = 1; i < pool.length; i++) {
      if (pool[i].price < best.price) best = pool[i];
    }
    const seller = sellerById.get(best.sellerId);
    return seller
      ? { id: seller.id, name: seller.name, website: seller.website, logo: seller.logo ?? null }
      : null;
  };
}

export function buildSpotlight(
  categories: CategoryInfo[],
  summaries: ProductSummary[],
  offers: Offer[] = [],
  sellers: Seller[] = [],
) {
  const cheapestSellerOf = makeCheapestSellerLookup(summaries, offers, sellers);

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
        items: [...items]
          .sort(spotlightRank)
          .slice(0, SPOTLIGHT_SIZE)
          .map((s): SpotlightItem => ({
            ...toCardSummary(s),
            cheapestSeller: cheapestSellerOf(s.product.id),
          })),
      },
    ]),
  );
  return { categories: eligible.map((entry) => entry.meta), data };
}

export function buildDeals(
  summaries: ProductSummary[],
  offers: Offer[],
  history: PricePoint[],
  sellers: Seller[] = [],
): HomeDealData[] {
  const byId = new Map(summaries.map((s) => [s.product.id, s]));
  const cheapestSellerOf = makeCheapestSellerLookup(summaries, offers, sellers);
  return recentDrops(summaries, offers, history)
    .flatMap((drop) => {
      const summary = byId.get(drop.productId);
      return summary
        ? [
            {
              card: toCardSummary(summary),
              from: drop.from,
              amount: drop.amount,
              daysAgo: drop.daysAgo,
              cheapestSeller: cheapestSellerOf(drop.productId),
            },
          ]
        : [];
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
