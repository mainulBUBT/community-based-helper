import type { CategoryInfo, Offer, OfferView, PricePoint, ProductSummary, Seller } from "@/types/catalog";
import type {
  CategoryTileData,
  ComparePickData,
  DiscountTierCategoryData,
  DiscountTierItem,
  DiscountTierOffer,
  DiscountTiersData,
  HomeDealData,
  HomeRowData,
  SpotlightCategory,
  SpotlightData,
} from "@/types/home";
import { byPopularity, byPrice, byStock, recentDrops, toCardSummary } from "@/utils/catalog";
import { belongsToCategory } from "@/utils/categories";

const ROW_SIZE = 6;
const HOME_ROWS_LIMIT = 10;
const SPOTLIGHT_SIZE = 12;
const DEAL_SIZE = 12;
const TIER_SLIDE_SIZE = 12;
const TIER_FEATURED_SIZE = 7;
const TIER_CATEGORY_LIMIT = 3;
const TIER_CATEGORY_ITEMS = 6;

const discountPercent = (summary: ProductSummary) =>
  summary.lowest && summary.compareAt && summary.compareAt > summary.lowest
    ? Math.round(((summary.compareAt - summary.lowest) / summary.compareAt) * 100)
    : 0;

const byDealRank = (a: ProductSummary, b: ProductSummary) =>
  byStock(a, b) ||
  b.sellerCount - a.sellerCount ||
  discountPercent(b) - discountPercent(a) ||
  byPopularity(a, b);

const byDeepDealRank = (a: ProductSummary, b: ProductSummary) =>
  byStock(a, b) ||
  discountPercent(b) - discountPercent(a) ||
  b.sellerCount - a.sellerCount ||
  byPopularity(a, b);

export function buildDiscountTiers(
  categories: CategoryInfo[],
  summaries: ProductSummary[],
  offers: Offer[],
  sellers: Seller[],
): DiscountTiersData {
  const sellerMap = new Map(sellers.map((s) => [s.id, s]));
  const offersByVariant = new Map<string, Offer[]>();
  for (const offer of offers) {
    if (!sellerMap.has(offer.sellerId)) continue;
    const list = offersByVariant.get(offer.variantId);
    if (list) list.push(offer);
    else offersByVariant.set(offer.variantId, [offer]);
  }

  const toTierItem = (summary: ProductSummary): DiscountTierItem => {
    const lowest = summary.lowest ?? 0;
    const compareAt = summary.compareAt ?? lowest;
    // যে ভার্সনে সবচেয়ে কম দাম, সেই ভার্সনের সব দোকানের অফার নিয়ে আসি যাতে আসল তুলনা দেখায়
    let bestVariant = summary.product.variants[0];
    let bestOffers: Offer[] = [];
    for (const variant of summary.product.variants) {
      const own = offersByVariant.get(variant.id) ?? [];
      if (own.some((o) => o.price === lowest && (summary.inStock ? o.inStock !== false : true))) {
        bestVariant = variant;
        bestOffers = own;
        break;
      }
      if (!bestOffers.length && own.length) {
        bestVariant = variant;
        bestOffers = own;
      }
    }

    const pool = bestOffers.some((o) => o.inStock !== false)
      ? bestOffers.filter((o) => o.inStock !== false)
      : bestOffers;

    const perSeller = new Map<string, Offer>();
    for (const offer of pool) {
      const existing = perSeller.get(offer.sellerId);
      if (!existing || offer.price < existing.price) perSeller.set(offer.sellerId, offer);
    }

    const uniqueSorted = [...perSeller.values()].sort(byPrice);
    const highest = uniqueSorted.length > 1 ? uniqueSorted[uniqueSorted.length - 1].price : null;
    const topOffers: DiscountTierOffer[] = uniqueSorted.slice(0, 3).map((offer) => {
      const seller = sellerMap.get(offer.sellerId)!;
      return {
        price: offer.price,
        inStock: offer.inStock,
        seller: { id: seller.id, name: seller.name, website: seller.website, logo: seller.logo ?? null },
      };
    });

    const card = toCardSummary(summary);
    return {
      card: { ...card, sellerCount: Math.max(card.sellerCount, uniqueSorted.length) },
      discountPct: discountPercent(summary),
      saveAmount: Math.max(0, compareAt - lowest),
      highest: highest && highest > lowest ? highest : null,
      variantId: bestVariant?.id ?? "",
      variantLabel: bestVariant?.label ?? "",
      topOffers,
    };
  };

  const discounted = summaries.filter((s) => discountPercent(s) >= 10 && discountPercent(s) <= 50);

  const pickBand = (min: number, max: number, limit: number, rank: (a: ProductSummary, b: ProductSummary) => number) => {
    const list = discounted
      .filter((s) => {
        const pct = discountPercent(s);
        return pct >= min && pct <= max;
      })
      .sort(rank);
    return { total: list.length, items: list.slice(0, limit).map(toTierItem) };
  };

  const tier20Pool = discounted.filter((s) => {
    const pct = discountPercent(s);
    return pct >= 20 && pct <= 29;
  });

  const tier20Categories: DiscountTierCategoryData[] = categories
    .filter((c) => !c.collection && !c.parent)
    .map((c) => {
      const items = tier20Pool.filter((s) => belongsToCategory(categories, c.slug, s.product)).sort(byDealRank);
      return items.length
        ? {
            slug: c.slug,
            name: c.name,
            nameEn: c.nameEn,
            icon: c.icon,
            total: items.length,
            items: items.slice(0, TIER_CATEGORY_ITEMS).map(toTierItem),
          }
        : null;
    })
    .filter((entry): entry is DiscountTierCategoryData => entry !== null)
    .sort((a, b) => b.total - a.total)
    .slice(0, TIER_CATEGORY_LIMIT);

  return {
    tier10: pickBand(10, 19, TIER_SLIDE_SIZE, byDealRank),
    tier20Categories,
    tier30: pickBand(30, 39, TIER_SLIDE_SIZE, byDeepDealRank),
    tier40: pickBand(40, 50, TIER_FEATURED_SIZE, byDeepDealRank),
  };
}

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

const realDiscount = (summary: ProductSummary) => {
  const pct = discountPercent(summary);
  return pct >= 10 && pct <= 50 ? pct : 0;
};

const byDiscountFirst = (a: ProductSummary, b: ProductSummary) =>
  byStock(a, b) ||
  realDiscount(b) - realDiscount(a) ||
  b.sellerCount - a.sellerCount ||
  byPopularity(a, b);

export function buildCategoryRows(categories: CategoryInfo[], summaries: ProductSummary[]): HomeRowData[] {
  return categories
    .filter((c) => !c.parent && c.showOnHome !== false)
    .map((c) => {
      const own = inCategory(categories, c.slug, summaries);
      const discountedCount = own.filter((s) => realDiscount(s) > 0).length;
      const items = [...own].sort(byDiscountFirst);
      return items.length
        ? {
            discountedCount,
            row: {
              slug: c.slug,
              name: c.name,
              nameEn: c.nameEn,
              total: items.length,
              items: items.slice(0, ROW_SIZE).map(toCardSummary),
            },
          }
        : null;
    })
    .filter((entry): entry is { discountedCount: number; row: HomeRowData } => entry !== null)
    .sort((a, b) => b.discountedCount - a.discountedCount || b.row.total - a.row.total)
    .slice(0, HOME_ROWS_LIMIT)
    .map((entry) => entry.row);
}

export function buildSpotlight(
  categories: CategoryInfo[],
  summaries: ProductSummary[],
  offers: Offer[] = [],
  sellers: Seller[] = [],
) {
  const sellerMap = new Map(sellers.map((s) => [s.id, s]));
  const offersByVariant = new Map<string, Offer[]>();
  for (const offer of offers) {
    if (!sellerMap.has(offer.sellerId)) continue;
    const list = offersByVariant.get(offer.variantId);
    if (list) list.push(offer);
    else offersByVariant.set(offer.variantId, [offer]);
  }
  const cheapestSellerFor = (summary: ProductSummary) => {
    if (!sellerMap.size || !summary.lowest) return null;
    const allOffers = summary.product.variants.flatMap((v) => offersByVariant.get(v.id) ?? []);
    const match = allOffers
      .filter((o) => o.price === summary.lowest && (summary.inStock ? o.inStock !== false : true))
      .sort(byPrice)[0];
    const seller = match ? sellerMap.get(match.sellerId) : null;
    return seller
      ? { id: seller.id, name: seller.name, website: seller.website, logo: seller.logo ?? null }
      : null;
  };
  const eligible = categories
    .filter((c) => !c.collection && summaries.some((s) => belongsToCategory(categories, c.slug, s.product) && (s.sellerCount ?? 0) >= 3))
    .map((c): { meta: SpotlightCategory; items: ProductSummary[]; discountedCount: number } => {
      const items = inCategory(categories, c.slug, summaries);
      const discountedCount = items.filter((s) => realDiscount(s) > 0).length;
      return { meta: { slug: c.slug, name: c.name, nameEn: c.nameEn, icon: c.icon, total: items.length }, items, discountedCount };
    })
    .sort((a, b) => b.discountedCount - a.discountedCount || b.meta.total - a.meta.total);
  const data: Record<string, SpotlightData> = Object.fromEntries(
    eligible.map(({ meta, items }) => [
      meta.slug,
      {
        slug: meta.slug,
        total: meta.total,
        items: [...items].sort(byDiscountFirst).slice(0, SPOTLIGHT_SIZE).map((s) => ({
          ...toCardSummary(s),
          cheapestSeller: cheapestSellerFor(s),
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
  const sellerMap = new Map(sellers.map((s) => [s.id, s]));
  const offersByVariant = new Map<string, Offer[]>();
  for (const offer of offers) {
    const list = offersByVariant.get(offer.variantId);
    if (list) list.push(offer);
    else offersByVariant.set(offer.variantId, [offer]);
  }

  return recentDrops(summaries, offers, history)
    .flatMap((drop) => {
      const summary = byId.get(drop.productId);
      if (!summary) return [];
      const lowest = summary.lowest ?? 0;
      let bestOffer: Offer | null = null;
      let bestVariantId = "";
      for (const variant of summary.product.variants) {
        const own = offersByVariant.get(variant.id) ?? [];
        const match = own
          .filter((o) => o.inStock !== false && o.price === lowest && sellerMap.has(o.sellerId))
          .sort(byPrice)[0];
        if (match) {
          bestOffer = match;
          bestVariantId = variant.id;
          break;
        }
      }
      const seller = bestOffer ? sellerMap.get(bestOffer.sellerId) : null;
      return [
        {
          card: toCardSummary(summary),
          from: drop.from,
          amount: drop.amount,
          daysAgo: drop.daysAgo,
          discountPct: drop.from > 0 ? Math.round((drop.amount / drop.from) * 100) : 0,
          variantId: bestVariantId,
          cheapestOffer:
            bestOffer && seller
              ? {
                  price: bestOffer.price,
                  inStock: bestOffer.inStock,
                  seller: { id: seller.id, name: seller.name, website: seller.website, logo: seller.logo ?? null },
                }
              : null,
        },
      ];
    })
    .sort((a, b) => b.discountPct - a.discountPct || b.amount - a.amount)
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
