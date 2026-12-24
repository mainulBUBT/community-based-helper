import type { CategoryInfo, Offer, OfferView, PricePoint, ProductSummary, Seller } from "@/types/catalog";
import type {
  CategoryTileData,
  ComparePickData,
  HomeCuratedDeals,
  HomeDealData,
  HomeDiscountGroup,
  HomeDiscountItem,
  HomeRowData,
  SpotlightCategory,
  SpotlightData,
} from "@/types/home";
import { byPopularity, byPrice, byStock, recentDrops, toCardSummary } from "@/utils/catalog";
import { belongsToCategory } from "@/utils/categories";

const ROW_SIZE = 6;
const SPOTLIGHT_SIZE = 12;
const DEAL_SIZE = 20;
const BUDGET_MOBILE_MAX = 30000;
const COMMODITY_CATS = new Set(["dates", "date-jaggery", "honey", "oil-ghee", "ghee-oil"]);
const EVERYDAY_CATS = new Set([
  "baby-care",
  "diapers",
  "electric-kettle",
  "fan",
  "trimmer",
  "water-purifier",
  "powerbank",
  "router",
  "earbuds",
  "charger",
  "speaker",
  "headphones",
]);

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
        items: [...items].sort(spotlightRank).slice(0, SPOTLIGHT_SIZE).map(toCardSummary),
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
      return summary ? [{ card: toCardSummary(summary), from: drop.from, amount: drop.amount, daysAgo: drop.daysAgo }] : [];
    })
    .slice(0, DEAL_SIZE);
}

function toDiscountGroup(pool: HomeDiscountItem[], pick: HomeDiscountItem[]): HomeDiscountGroup {
  if (!pool.length) return { total: 0, minPct: 0, maxPct: 0, items: [] };
  const minPct = Math.min(...pool.map((i) => i.discountPct));
  const maxPct = Math.max(...pool.map((i) => i.discountPct));
  return { total: pool.length, minPct, maxPct, items: pick };
}

function pickDiverse(sorted: HomeDiscountItem[], limit: number, maxPerCat: number): HomeDiscountItem[] {
  const seen = new Map<string, number>();
  const out: HomeDiscountItem[] = [];
  for (const item of sorted) {
    const cat = item.card.product.category;
    const count = seen.get(cat) ?? 0;
    if (count >= maxPerCat) continue;
    seen.set(cat, count + 1);
    out.push(item);
    if (out.length >= limit) break;
  }
  return out;
}

export function buildCuratedDeals(
  categories: CategoryInfo[],
  summaries: ProductSummary[],
  offers: Offer[],
  sellers: Seller[],
): HomeCuratedDeals {
  const catBySlug = new Map(categories.map((c) => [c.slug, c]));
  const sellerById = new Map(sellers.map((s) => [s.id, s]));
  const offersByVariant = new Map<string, Offer[]>();
  for (const offer of offers) {
    const list = offersByVariant.get(offer.variantId);
    if (list) list.push(offer);
    else offersByVariant.set(offer.variantId, [offer]);
  }

  const all: HomeDiscountItem[] = [];
  for (const s of summaries) {
    if (s.inStock === false || !s.lowest || !s.compareAt || s.compareAt <= s.lowest) continue;
    if (s.product.commodity || COMMODITY_CATS.has(s.product.category)) continue;
    const discountPct = Math.round(((s.compareAt - s.lowest) / s.compareAt) * 100);
    if (discountPct < 1 || discountPct > 100) continue;

    const productOffers = s.product.variants.flatMap((v) => offersByVariant.get(v.id) ?? []);
    const liveOffers = productOffers.filter((o) => o.inStock !== false);
    const bestOffer = (liveOffers.length ? liveOffers : productOffers).sort(byPrice)[0];
    const seller = bestOffer ? sellerById.get(bestOffer.sellerId) : undefined;
    const cat = catBySlug.get(s.product.category);

    all.push({
      card: toCardSummary(s),
      discountPct,
      saveAmount: s.compareAt - s.lowest,
      categoryLabel: cat?.name ?? s.product.category,
      categoryLabelEn: cat?.nameEn ?? s.product.category,
      cheapestSeller: seller
        ? { id: seller.id, name: seller.name, website: seller.website, logo: seller.logo ?? null }
        : null,
      variantId: bestOffer?.variantId,
    });
  }

  const byPctThenSave = (a: HomeDiscountItem, b: HomeDiscountItem) =>
    b.discountPct - a.discountPct || b.saveAmount - a.saveAmount;
  const bySaveValue = (a: HomeDiscountItem, b: HomeDiscountItem) =>
    b.discountPct - a.discountPct || b.card.sellerCount - a.card.sellerCount;

  const mixedPool = all.filter((i) => i.card.sellerCount >= 2).sort(byPctThenSave);
  const laptopPool = all.filter((i) => i.card.product.category === "laptop").sort(byPctThenSave);
  const budgetMobilePool = all
    .filter((i) => i.card.product.category === "mobile" && (i.card.lowest ?? Infinity) <= BUDGET_MOBILE_MAX)
    .sort(bySaveValue);
  const skincarePool = all.filter((i) => i.card.product.category === "skincare").sort(byPctThenSave);
  const everydayPool = all
    .filter((i) => EVERYDAY_CATS.has(i.card.product.category) && i.card.sellerCount >= 2)
    .sort(byPctThenSave);

  return {
    dealsOfDay: toDiscountGroup(mixedPool, pickDiverse(mixedPool, 6, 1)),
    laptops: toDiscountGroup(laptopPool, laptopPool.slice(0, 6)),
    budgetMobiles: toDiscountGroup(budgetMobilePool, budgetMobilePool.slice(0, 6)),
    skincare: toDiscountGroup(skincarePool, skincarePool.slice(0, 6)),
    everyday: toDiscountGroup(everydayPool, pickDiverse(everydayPool, 8, 2)),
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
