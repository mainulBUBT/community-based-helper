import {
  BUDGET_DEAL_GRID_SIZE,
  BUDGET_DEAL_MAX_PRICE,
  DISCOUNT_MAX_PER_CATEGORY,
  DISCOUNT_MIN_PCT,
  DISCOUNT_SLIDER_SIZE,
  ROTATING_MIN_COUNT,
  ROTATING_POOL_LIMIT,
} from "@/config/discounts";
import type { CategoryInfo, Offer, OfferView, PricePoint, ProductSummary, Seller } from "@/types/catalog";
import type {
  CategoryTileData,
  ComparePickData,
  DiscountItem,
  DiscountShelvesData,
  HomeDealData,
  HomeRowData,
  RotatingCategoryDeals,
  SpotlightCategory,
  SpotlightData,
  SpotlightItem,
  SpotlightSeller,
} from "@/types/home";
import { byPopularity, byStock, discountPercent, pickSellerPreviews, recentDrops, toCardSummary } from "@/utils/catalog";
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
  const sellerStackOf = makeSellerStackLookup(summaries, offers, sellers);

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
          .map((s): SpotlightItem => {
            const card = toCardSummary(s);
            return {
              ...card,
              sellers: card.sellers?.length ? card.sellers : sellerStackOf(s.product.id),
              cheapestSeller: cheapestSellerOf(s.product.id),
            };
          }),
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
  const sellerStackOf = makeSellerStackLookup(summaries, offers, sellers);
  return recentDrops(summaries, offers, history)
    .flatMap((drop) => {
      const summary = byId.get(drop.productId);
      if (!summary) return [];
      const card = toCardSummary(summary);
      return [
        {
          card: {
            ...card,
            sellers: card.sellers?.length ? card.sellers : sellerStackOf(drop.productId),
          },
          from: drop.from,
          amount: drop.amount,
          daysAgo: drop.daysAgo,
          cheapestSeller: cheapestSellerOf(drop.productId),
        },
      ];
    })
    .slice(0, DEAL_SIZE);
}

function makeSellerStackLookup(summaries: ProductSummary[], offers: Offer[], sellers: Seller[], limit = 3) {
  const sellerById = new Map(sellers.map((s) => [s.id, s]));
  const variantToProduct = new Map(
    summaries.flatMap((s) => s.product.variants.map((v) => [v.id, s.product.id] as const)),
  );
  const byProduct = new Map<string, Set<string>>();
  for (const offer of offers) {
    if (offer.published === false) continue;
    const productId = variantToProduct.get(offer.variantId);
    if (!productId || !sellerById.has(offer.sellerId)) continue;
    const set = byProduct.get(productId);
    if (set) set.add(offer.sellerId);
    else byProduct.set(productId, new Set([offer.sellerId]));
  }
  return (productId: string): SpotlightSeller[] => {
    const ids = byProduct.get(productId);
    if (!ids?.size) return [];
    return pickSellerPreviews([...ids].map((id) => sellerById.get(id)!), productId, limit);
  };
}

export function buildDiscountShelves(
  categories: CategoryInfo[],
  summaries: ProductSummary[],
  offers: Offer[] = [],
  sellers: Seller[] = [],
  excludeSlugs: ReadonlySet<string> = new Set(),
): DiscountShelvesData {
  const catBySlug = new Map(categories.map((c) => [c.slug, c]));
  const cheapestSellerOf = makeCheapestSellerLookup(summaries, offers, sellers);
  const sellerStackOf = makeSellerStackLookup(summaries, offers, sellers);

  const pool: DiscountItem[] = [];
  for (const s of summaries) {
    if (!s.inStock) continue;
    const offPct = discountPercent(s);
    if (offPct < DISCOUNT_MIN_PCT || !s.lowest || !s.compareAt) continue;
    const cat = catBySlug.get(s.product.category);
    if (!cat || cat.collection?.length) continue;
    const card = toCardSummary(s);
    const stack = card.sellers?.length ? card.sellers : sellerStackOf(s.product.id);
    pool.push({
      card: { ...card, sellers: stack },
      save: s.compareAt - s.lowest,
      offPct,
      categorySlug: cat.slug,
      categoryName: cat.name,
      categoryNameEn: cat.nameEn,
      cheapestSeller: cheapestSellerOf(s.product.id),
      sellers: stack,
    });
  }

  const pickDiverse = (list: DiscountItem[], limit: number, maxPerCat: number, skip: ReadonlySet<string>) => {
    const out: DiscountItem[] = [];
    const perCat = new Map<string, number>();
    for (const item of list) {
      if (out.length >= limit) break;
      if (skip.has(item.card.product.slug)) continue;
      const used = perCat.get(item.categorySlug) ?? 0;
      if (used >= maxPerCat) continue;
      out.push(item);
      perCat.set(item.categorySlug, used + 1);
    }
    return out;
  };

  const skip = new Set(excludeSlugs);
  const bySlug = new Map(pool.map((item) => [item.card.product.slug, item]));

  const budgetPool = pool
    .filter((item) => (item.card.lowest ?? Infinity) <= BUDGET_DEAL_MAX_PRICE)
    .sort((a, b) => b.offPct - a.offPct || b.save - a.save);
  const budgetItems = pickDiverse(budgetPool, BUDGET_DEAL_GRID_SIZE, DISCOUNT_MAX_PER_CATEGORY, skip);
  const budgetMaxOff = budgetItems.reduce((max, item) => Math.max(max, item.offPct), 0);

  const rotating: RotatingCategoryDeals[] = categories
    .filter((c) => !c.parent && !c.collection?.length)
    .map((cat) => {
      const matches = inCategory(categories, cat.slug, summaries)
        .filter((s) => bySlug.has(s.product.slug))
        .map((s) => bySlug.get(s.product.slug)!)
        .sort((a, b) => b.offPct - a.offPct || b.save - a.save);
      return {
        slug: cat.slug,
        name: cat.name,
        nameEn: cat.nameEn,
        icon: cat.icon,
        total: matches.length,
        maxOff: matches[0]?.offPct ?? 0,
        items: matches.slice(0, DISCOUNT_SLIDER_SIZE),
      };
    })
    .filter((cat) => cat.total >= ROTATING_MIN_COUNT)
    .sort((a, b) => b.total - a.total)
    .slice(0, ROTATING_POOL_LIMIT);

  return {
    budget: { total: budgetPool.length, maxOff: budgetMaxOff, items: budgetItems },
    rotating,
  };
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
