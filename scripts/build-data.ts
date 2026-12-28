// build এর আগে Supabase থেকে পুরো ক্যাটালগ এনে public/data/catalog/ এ বেক করে।
// সাইট তখন ভিজিটরের ডেটা CDN থেকে দেয়, Supabase এ egress হয় না।
// Supabase যুক্ত না থাকলে নমুনা ডেটা বেক হয় (ডেমো মোড)।
import { mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { DEFAULT_SETTINGS } from "../src/config/site";
import { summarize } from "../src/services/catalog-core";
import { buildDeals, buildDiscountShelves, buildSpotlight } from "../src/services/home-builder";
import { toCategory, toOffer, toPricePoint, toProduct, toPromo, toSeller } from "../src/services/mappers";
import { toCard } from "../src/utils/catalog";
import { safeUrl } from "../src/utils/url";
import type { SiteSettings } from "../src/types/admin";
import type { CategoryInfo, Offer, PricePoint, Product, Promo, Seller } from "../src/types/catalog";

const OUT = path.join(process.cwd(), "public", "data", "catalog");
const LOGOS = path.join(process.cwd(), "public", "sellers");
const SINCE = new Date(Date.now() - 31 * 86400000).toISOString();

// মরা ছবির লিংক আগেই বাদ দিতে প্রতিটা ইউনিক ছবির URL একবার করে জিজ্ঞেস; ফল ক্যাশে থাকে
// (.cache/image-checks.json) — ঠিক থাকা লিংক সপ্তাহে একবার, মরা লিংক দিনে একবার আবার দেখা হয়
const IMAGE_CACHE = path.join(process.cwd(), ".cache", "image-checks.json");
const IMAGE_OK_TTL = 7 * 86400000;
const IMAGE_DEAD_TTL = 86400000;
const IMAGE_CONCURRENCY = 12;
const IMAGE_TIMEOUT = 8000;
const IMAGE_UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36";

interface ImageCheck {
  ok: boolean;
  t: number;
}

async function imageAlive(url: string): Promise<boolean> {
  try {
    const res = await fetch(url, { method: "HEAD", headers: { "User-Agent": IMAGE_UA }, redirect: "follow", signal: AbortSignal.timeout(IMAGE_TIMEOUT) });
    if (res.ok) return true;
    // কিছু সার্ভার HEAD নেয় না (405/501) বা বট-UA আটকায় — GET-এ আবার দেখা
    if (res.status !== 405 && res.status !== 501 && res.status !== 403) return false;
  } catch {}
  try {
    const res = await fetch(url, { headers: { "User-Agent": IMAGE_UA, Range: "bytes=0-0" }, redirect: "follow", signal: AbortSignal.timeout(IMAGE_TIMEOUT) });
    await res.body?.cancel();
    return res.status < 400;
  } catch {
    return false;
  }
}

async function checkImages(products: Product[]): Promise<Map<string, boolean>> {
  const urls = [...new Set(products.flatMap((product) => product.images ?? []))];
  let cache: Record<string, ImageCheck> = {};
  try {
    cache = JSON.parse(await readFile(IMAGE_CACHE, "utf8")) as Record<string, ImageCheck>;
  } catch {}
  const now = Date.now();
  const due = urls.filter((url) => {
    const hit = cache[url];
    if (!hit) return true;
    const ttl = hit.ok ? IMAGE_OK_TTL : IMAGE_DEAD_TTL;
    return now - hit.t > ttl;
  });
  let index = 0;
  const worker = async () => {
    while (index < due.length) {
      const url = due[index++];
      const ok = await imageAlive(url);
      cache[url] = { ok, t: now };
    }
  };
  await Promise.all(Array.from({ length: Math.min(IMAGE_CONCURRENCY, due.length) }, worker));
  await mkdir(path.dirname(IMAGE_CACHE), { recursive: true });
  await writeFile(IMAGE_CACHE, JSON.stringify(cache));
  const dead = urls.filter((url) => cache[url]?.ok === false);
  console.log(`ছবি যাচাই: ${urls.length} লিংক, ${due.length} নতুন দেখা, ${dead.length} মরা`);
  return new Map(urls.map((url) => [url, cache[url]?.ok ?? true]));
}

// Supabase একবারে ১০০০ সারির বেশি দেয় না
async function all<T>(run: (from: number, to: number) => PromiseLike<{ data: T[] | null; error: unknown }>): Promise<T[]> {
  const rows: T[] = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await run(from, from + 999);
    if (error) throw error;
    const batch = data ?? [];
    rows.push(...batch);
    if (batch.length < 1000) return rows;
  }
}

interface Raw {
  categories: CategoryInfo[];
  products: Product[];
  sellers: Seller[];
  offers: Offer[];
  promos: Promo[];
  history: PricePoint[];
  settings: SiteSettings;
}

async function fromSupabase(db: SupabaseClient): Promise<Raw> {
  const [categories, productRows, sellers, offerRows, promos, historyRows, settingsRow] = await Promise.all([
    all((from, to) => db.from("categories").select("*").order("position").order("slug").range(from, to)),
    all((from, to) => db.from("products").select("*, variants(*)").order("popularity", { ascending: false }).order("id").range(from, to)),
    all((from, to) => db.from("sellers").select("*").order("id").range(from, to)),
    all((from, to) => db.from("offers").select("*").order("id").range(from, to)),
    all((from, to) => db.from("promos").select("*").order("id").range(from, to)),
    all((from, to) => db.from("price_history").select("*").gte("seen_at", SINCE).order("offer_id").order("seen_at").range(from, to)),
    db.from("site_settings").select("value").maybeSingle(),
  ]);
  if (settingsRow.error) throw settingsRow.error;
  return {
    categories: categories.map(toCategory),
    products: productRows.map(toProduct),
    sellers: sellers.map(toSeller),
    offers: offerRows.map(toOffer).filter((o) => o.published),
    promos: promos.map(toPromo),
    history: historyRows.map(toPricePoint),
    settings: {
      ...DEFAULT_SETTINGS,
      ...((settingsRow.data?.value as Partial<SiteSettings> | undefined) ?? {}),
    },
  };
}

async function fromSample(): Promise<Raw> {
  const s = await import("../src/data/sample");
  const c = await s.loadSampleCatalog();
  return {
    categories: s.sampleCategories,
    products: c.sampleProducts,
    sellers: c.sampleSellers,
    offers: c.sampleOffers.filter((o) => o.published),
    promos: s.samplePromos,
    history: c.sampleHistory,
    settings: { ...s.sampleSettings },
  };
}

async function main() {
  const url = process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  const live = Boolean(url && key);
  if (!live && process.env.CI) throw new Error("CI তে Supabase এর URL বা PUBLISHABLE_KEY নেই, নমুনা ডেটা দিয়ে লাইভ সাইট বানানো হবে না");
  if (!live) console.warn("⚠️  Supabase যুক্ত নেই — নমুনা ডেটায় বেক হচ্ছে, লাইভ নয়! (.env.local এ NEXT_PUBLIC_SUPABASE_URL আর PUBLISHABLE_KEY দিন)");
  const source = live ? await fromSupabase(createClient(url!, key!, { auth: { persistSession: false } })) : await fromSample();
  const categories = source.categories.filter((c) => c.active && c.collection?.length !== 0);
  const shown = new Set(categories.map((c) => c.slug));
  // যে দোকানের নিজের লোগো ফাইল আছে শুধু তারই পথ; বাকিদের জন্য ব্রাউজার আর ফাঁকা ফাইল খুঁজতে যায় না
  const logos = new Map((await readdir(LOGOS).catch(() => [] as string[])).map((file) => [path.parse(file).name, `/sellers/${file}`]));
  const sellers = source.sellers.map((seller) => ({ ...seller, logo: logos.get(seller.id) ?? null }));
  // বন্ধ (active=false) পণ্য বেক হয় না — পুরনো পণ্য ক্যাটাগরি আর লিংক থেকে বাদ পড়ে
  const raw = { ...source, categories, sellers, products: source.products.filter((p) => p.active !== false && shown.has(p.category)) };

  // মরা ছবির লিংক বাদ — যে পণ্যের সব ছবি মরা সেটা হোমের তাকে আসবে না (home-builder ফাঁকা images বাদ দেয়)
  const checks = await checkImages(raw.products);
  const before = new Map(raw.products.map((product) => [product.slug, (product.images ?? []).length]));
  for (const product of raw.products) product.images = (product.images ?? []).filter((src) => checks.get(src) !== false);
  const imageless = raw.products.filter((product) => (product.images ?? []).length === 0);
  if (imageless.length) {
    console.warn(`⚠️  ${imageless.length} পণ্যের ছবি কোনোটাই খোলে না (হোমের তাক থেকে বাদ): ${imageless.slice(0, 8).map((p) => `${p.name} (আগে ${before.get(p.slug)})`).join(", ")}`);
  }

  // ভ্যারিয়েন্ট আর অফারকে পণ্যের ভাগ অনুযায়ী ফাইলে ভাগ করা — বড় ক্যাটালগে এক ফাইল হালকা থাকে
  const variantCategory = new Map<string, string>();
  const offerCategory = new Map<string, string>();
  for (const product of raw.products) {
    for (const variant of product.variants) variantCategory.set(variant.id, product.category);
  }
  for (const offer of raw.offers) {
    const category = variantCategory.get(offer.variantId);
    if (category) offerCategory.set(offer.id, category);
  }
  interface Chunk {
    products: Product[];
    offers: Offer[];
    history: PricePoint[];
  }
  const chunks = new Map<string, Chunk>();
  const chunk = (slug: string) => {
    let list = chunks.get(slug);
    if (!list) chunks.set(slug, (list = { products: [], offers: [], history: [] }));
    return list;
  };
  for (const category of raw.categories) chunk(category.slug);
  for (const product of raw.products) chunk(product.category).products.push(product);
  for (const offer of raw.offers) {
    const category = offerCategory.get(offer.id);
    if (category) chunk(category).offers.push(offer);
  }
  for (const point of raw.history) {
    const category = offerCategory.get(point.offerId);
    if (category) chunk(category).history.push(point);
  }

  const settings: SiteSettings = {
    ...raw.settings,
    logoUrl: safeUrl(raw.settings.logoUrl),
    facebook: safeUrl(raw.settings.facebook),
    youtube: safeUrl(raw.settings.youtube),
    announcementLink: safeUrl(raw.settings.announcementLink, { relative: true }),
    popupImage: safeUrl(raw.settings.popupImage, { relative: true }),
    popupLink: safeUrl(raw.settings.popupLink, { relative: true }),
    bannerImage: safeUrl(raw.settings.bannerImage, { relative: true }),
    bannerImageMobile: safeUrl(raw.settings.bannerImageMobile, { relative: true }),
    bannerLink: safeUrl(raw.settings.bannerLink, { relative: true }),
  };

  await mkdir(OUT, { recursive: true });
  await writeFile(
    path.join(OUT, "manifest.json"),
    JSON.stringify({ generatedAt: new Date().toISOString(), categories: raw.categories, sellers: raw.sellers, promos: raw.promos, settings }),
  );
  for (const [slug, data] of chunks) {
    await writeFile(path.join(OUT, `${slug}.json`), JSON.stringify(data));
  }
  // খোঁজা, সাজেশন আর সেভ পাতা শুধু কার্ড দেখায়: পুরো ক্যাটালগের বদলে এই হালকা ফাইল (স্পেক, বিবরণ, দামের ইতিহাস ছাড়া)
  const catalog = { categories: raw.categories, products: raw.products, sellers: raw.sellers, offers: raw.offers, promos: raw.promos };
  const rawSummaries = raw.products.map((product) => toCard(summarize(catalog, product)));
  const deals = buildDeals(rawSummaries, raw.offers, raw.history, raw.sellers);
  const recentDropBySlug = new Map(deals.map((d) => [d.card.product.slug, d.amount]));
  const summaries = rawSummaries.map((s) => {
    const amount = recentDropBySlug.get(s.product.slug);
    return amount ? { ...s, recentDrop: amount } : s;
  });
  await writeFile(path.join(OUT, "summaries.json"), JSON.stringify(summaries));
  const spotlight = buildSpotlight(raw.categories, summaries, raw.offers, raw.sellers);
  const spotlightDir = path.join(OUT, "spotlight");
  await rm(spotlightDir, { recursive: true, force: true });
  await mkdir(spotlightDir, { recursive: true });
  for (const [slug, data] of Object.entries(spotlight.data)) {
    await writeFile(path.join(spotlightDir, `${slug}.json`), JSON.stringify(data));
  }
  const dealSlugs = new Set(deals.map((d) => d.card.product.slug));
  const { rotating } = buildDiscountShelves(raw.categories, summaries, raw.offers, raw.sellers, dealSlugs);
  const rotatingDir = path.join(OUT, "rotating");
  await rm(rotatingDir, { recursive: true, force: true });
  await mkdir(rotatingDir, { recursive: true });
  for (const cat of rotating) {
    await writeFile(path.join(rotatingDir, `${cat.slug}.json`), JSON.stringify(cat));
  }
  const offers = raw.offers.length;
  console.log(`${live ? "লাইভ Supabase" : "নমুনা ডেটা"} থেকে বেক হলো: ${raw.products.length} পণ্য, ${offers} দাম, ${chunks.size} ভাগ, ${spotlight.categories.length} স্পটলাইট, ${rotating.length} রোটেটিং → public/data/catalog/`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
