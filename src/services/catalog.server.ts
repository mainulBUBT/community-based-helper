import { readFile } from "node:fs/promises";
import path from "node:path";
import { BRAND_MIN_PRODUCTS } from "@/config/brands";
import { BUDGET_MIN_PRODUCTS, BUDGETS } from "@/config/budgets";
import { DEFAULT_SETTINGS } from "@/config/site";
import type { SiteSettings } from "@/types/admin";
import type { HomeData } from "@/types/home";
import { pickHomeBrandCards, pickHomeBrands, groupBrands, groupProductBrands, type BrandGroup } from "@/utils/brands";
import { byStock, toCard } from "@/utils/catalog";
import { belongsToCategory } from "@/utils/categories";
import { brandSlug, safeUrl } from "@/utils/url";
import { makeService, type Catalog } from "./catalog-core";
import type { BakedChunk, BakedManifest } from "./catalog";
import { buildCategoryTiles, buildDeals, buildDiscountShelves, buildSpotlight, compactComparePicks } from "./home-builder";

// build এর সময় সার্ভার-সাইড পেজগুলো একই বেক করা ফাইল সরাসরি ডিস্ক থেকে পড়ে।
const DIR = path.join(process.cwd(), "public", "data", "catalog");

const read = async <T>(name: string): Promise<T> => JSON.parse(await readFile(path.join(DIR, name), "utf8")) as T;

let manifestP: Promise<BakedManifest> | null = null;
let chunksP: Promise<BakedChunk[]> | null = null;
let brandsP: Promise<BrandGroup[]> | null = null;

const manifest = () => (manifestP ??= read<BakedManifest>("manifest.json"));

async function fetchCatalog(): Promise<Catalog> {
  const m = await manifest();
  chunksP ??= Promise.all(m.categories.map((c) => read<BakedChunk>(`${c.slug}.json`)));
  const baked = await chunksP;
  return {
    categories: m.categories,
    sellers: m.sellers,
    promos: m.promos,
    products: baked.flatMap((c) => c.products),
    offers: baked.flatMap((c) => c.offers),
  };
}

async function loadHistory(offerIds: string[]) {
  const byId = new Set(offerIds);
  const baked = (await chunksP) ?? [];
  return baked.flatMap((c) => c.history.filter((p) => byId.has(p.offerId)));
}

export async function getSiteSettings(): Promise<SiteSettings> {
  const { settings } = await manifest();
  return {
    ...DEFAULT_SETTINGS,
    ...settings,
    logoUrl: safeUrl(settings.logoUrl),
    facebook: safeUrl(settings.facebook),
    youtube: safeUrl(settings.youtube),
    announcementLink: safeUrl(settings.announcementLink, { relative: true }),
    popupImage: safeUrl(settings.popupImage, { relative: true }),
    popupLink: safeUrl(settings.popupLink, { relative: true }),
    bannerImage: safeUrl(settings.bannerImage, { relative: true }),
    bannerImageMobile: safeUrl(settings.bannerImageMobile, { relative: true }),
    bannerLink: safeUrl(settings.bannerLink, { relative: true }),
  };
}

export const { loadCatalog, listSummaries, listCategories, listSellers, listComparisons, getProductDetail, getSellerDetail } = makeService(
  fetchCatalog,
  loadHistory,
);

function countProductsBySeller(
  products: { id: string; variants: { id: string }[] }[],
  offers: { variantId: string; sellerId: string }[],
): Record<string, number> {
  const productOf = new Map(products.flatMap((p) => p.variants.map((v) => [v.id, p.id] as const)));
  const bySeller = new Map<string, Set<string>>();
  for (const offer of offers) {
    const product = productOf.get(offer.variantId);
    if (!product) continue;
    const set = bySeller.get(offer.sellerId) ?? new Set<string>();
    bySeller.set(offer.sellerId, set.add(product));
  }
  return Object.fromEntries([...bySeller].map(([id, set]) => [id, set.size]));
}

export async function getHomeData(): Promise<HomeData> {
  const [summaries, categories, allSellers, settings, comparisons, { products, offers }] = await Promise.all([
    listSummaries(),
    listCategories(),
    listSellers(),
    getSiteSettings(),
    listComparisons(),
    loadCatalog(),
  ]);
  const history = await loadHistory(offers.map((o) => o.id));
  const spotlight = buildSpotlight(categories, summaries, offers, allSellers);
  const sellerCounts = countProductsBySeller(products, offers);
  const topSellers = [...allSellers]
    .sort(
      (a, b) =>
        Number(b.verified) - Number(a.verified) ||
        (sellerCounts[b.id] ?? 0) - (sellerCounts[a.id] ?? 0) ||
        a.name.localeCompare(b.name),
    )
    .slice(0, 6);
  // হোমে শুধু নাম, লোগো, verified ও পণ্য-সংখ্যা দরকার — পুরো delivery নীতি/ঠিকানা RSC পেলোডে পাঠানো হয় না
  const sellers = topSellers.map((s) => ({
    id: s.id,
    name: s.name,
    kind: s.kind,
    website: s.website,
    phone: null,
    whatsapp: null,
    facebook: null,
    area: null,
    verified: s.verified,
    active: s.active,
    logo: s.logo ?? null,
  }));
  const homeSellerCounts = Object.fromEntries(topSellers.map((s) => [s.id, sellerCounts[s.id] ?? 0]));
  const deals = buildDeals(summaries, offers, history, allSellers);
  const dealSlugs = new Set(deals.map((d) => d.card.product.slug));
  const rawDiscounts = buildDiscountShelves(categories, summaries, offers, allSellers, dealSlugs);
  // প্রথম ক্যাটাগরি SSR HTML-এ থাকে; বাকিগুলো ক্লায়েন্টে /data/catalog/rotating/<slug>.json থেকে আসে যাতে মোবাইল পেলোড ~95KB হালকা হয়
  const discountShelves = {
    budget: rawDiscounts.budget,
    rotating: rawDiscounts.rotating.map((cat, i) => (i === 0 ? cat : { ...cat, items: [] })),
  };
  return {
    settings,
    comparisons: compactComparePicks(comparisons),
    tiles: buildCategoryTiles(categories, summaries),
    totalModels: summaries.length,
    rows: [],
    deals,
    discountShelves,
    spotlight: {
      categories: spotlight.categories,
      initial: spotlight.categories.length ? spotlight.data[spotlight.categories[0].slug] ?? null : null,
    },
    brands: pickHomeBrands(summaries),
    brandCards: pickHomeBrandCards(summaries),
    sellers,
    sellerCounts: homeSellerCounts,
    totalSellers: allSellers.length,
  };
}

export async function getSellersPage() {
  const { sellers, products, offers } = await loadCatalog();
  const counts = countProductsBySeller(products, offers);
  return { sellers, counts };
}

// ক্যাটাগরি পেজের স্ট্যাটিক HTML আর প্রথম রেন্ডারের জন্য: ভেতরের ভাগসহ, জনপ্রিয়তা অনুযায়ী
// কালেকশনের পাতায় (শীত) কালেকশনের নিজস্ব ক্রমই থাকে — এডমিনে সাজানো তালিকা প্রথম ৩০-এ দেখায়
export async function getCategoryPage(slug: string) {
  const [categories, summaries] = await Promise.all([listCategories(), listSummaries()]);
  const category = categories.find((c) => c.slug === slug);
  if (!category) return null;
  const order = new Map((category.collection ?? []).map((slug2, i) => [slug2, i]));
  const items = summaries
    .filter((s) => belongsToCategory(categories, slug, s.product))
    .sort((a, b) => byStock(a, b) || (order.has(a.product.slug) && order.has(b.product.slug) ? order.get(a.product.slug)! - order.get(b.product.slug)! : b.product.popularity - a.product.popularity));
  const parent = categories.find((c) => c.slug === category.parent) ?? null;
  return { category, parent, summaries: items.map(toCard) };
}

// বাজেটের পাতা: স্টকে থাকা, দাম বাজেটের মধ্যে; ক্রম ক্যাটাগরি পাতার মতো (লোকে বেশি খোঁজা আগে)।
// নিচের বাজেটের সাথে হুবহু এক তালিকা হলে পাতা নয়, Google-এ ডুপ্লিকেট হয়
export async function getBudgetPage(slug: string, budget: number) {
  const page = await getCategoryPage(slug);
  const amounts = BUDGETS[slug] ?? [];
  if (!page || !amounts.includes(budget)) return null;
  const within = (max: number) => page.summaries.filter((s) => s.inStock && s.lowest && s.lowest <= max);
  const summaries = within(budget);
  const below = amounts.filter((a) => a < budget).at(-1);
  if (summaries.length < BUDGET_MIN_PRODUCTS || (below && within(below).length === summaries.length)) return null;
  return { category: page.category, parent: page.parent, budget, summaries };
}

// যে বাজেটে যথেষ্ট পণ্য আছে শুধু সেগুলো; ক্যাটাগরি পাতার লিংক, sitemap আর static পাতা এখান থেকে
export async function listBudgets(slug?: string) {
  const pages = await Promise.all(
    Object.entries(BUDGETS)
      .filter(([category]) => !slug || category === slug)
      .flatMap(([category, amounts]) => amounts.map((amount) => getBudgetPage(category, amount))),
  );
  return pages.filter((p) => p !== null).map((p) => ({ slug: p.category.slug, budget: p.budget, count: p.summaries.length }));
}

// ব্র্যান্ড পেজ: শুধু ২+ পণ্য থাকা নন-কমোডিটি ব্র্যান্ডের পেজ হয় (১ পণ্যের পাতলা পেজ আর কমোডিটি বাদ)
export { BRAND_MIN_PRODUCTS };

export function listBrands() {
  return (brandsP ??= loadCatalog().then(({ categories, products }) => {
    const visible = new Set(categories.map((c) => c.slug));
    return groupProductBrands(products.filter((p) => visible.has(p.category)));
  }));
}

export async function getBrandPage(slug: string) {
  const [summaries, categories] = await Promise.all([listSummaries(), listCategories()]);
  const items = summaries
    .filter((s) => !s.product.commodity && brandSlug(s.product.brand) === slug)
    .sort((a, b) => byStock(a, b) || b.product.popularity - a.product.popularity);
  if (items.length < BRAND_MIN_PRODUCTS) return null;
  const brand = groupBrands(items)[0]?.name ?? items[0].product.brand;
  const used = new Set(items.map((s) => s.product.category));
  return { brand, summaries: items.map(toCard), categories: categories.filter((c) => used.has(c.slug)) };
}
