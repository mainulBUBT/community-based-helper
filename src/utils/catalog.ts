import {
  DISCOUNT_MIN_SAVE,
  DISCOUNT_MIN_SELLERS,
} from "@/config/discounts";
import type { CardSummary, Offer, OfferView, PricePoint, ProductSummary, Seller, SellerPreview } from "@/types/catalog";
import { isComparable } from "@/utils/compare";
import { cleanProductImages } from "@/utils/image";

export const byPrice = (a: { price: number }, b: { price: number }) => a.price - b.price;

const DAY = 86400000;

// "আগের দাম" এই দোকানে গত মাসে একবারও নেয়নি; অন্তত ২ সপ্তাহের ইতিহাস না থাকলে বলা যায় না
export function neverCharged(offer: Offer, history: PricePoint[]) {
  if (!offer.oldPrice || offer.oldPrice <= offer.price) return false;
  const points = history.filter((point) => point.offerId === offer.id);
  if (points.length < 2) return false;
  const times = points.map((point) => Date.parse(point.seenAt));
  if (Math.max(...times) - Math.min(...times) < 14 * DAY) return false;
  return Math.max(...points.map((point) => point.price)) < offer.oldPrice;
}

// বানান আর ফাঁকা জায়গা বাদে একই নাম, অথবা শুধু শেষে সাইজ বাড়তি ("Galaxy Watch8" আর "Galaxy Watch 8 40mm") মানে একই পণ্য
const nameKey = (brand: string, name: string) => `${brand} ${name}`.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "");
const SIZE_TAIL = /^(?![2-5]g$)\d+(?:mm|gb|tb|ml|g|mah|inch|in)$/;

// সাইট নামের আগে ব্র্যান্ড নিজেই বসায়; নামেও ব্র্যান্ড থাকলে "Anker Anker ..." হয়ে যায়
export function withoutBrand(brand: string, name: string) {
  const prefix = `${brand.trim()} `.toLowerCase();
  const trimmed = name.trim();
  return trimmed.toLowerCase().startsWith(prefix) && trimmed.length > prefix.length ? trimmed.slice(prefix.length).trim() : trimmed;
}

const nameWords = (text: string) => text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();

// পণ্যের নামের ভেতরেই ভার্সনের শব্দগুলো থাকলে (যেমন "… Standard Combo" + "Standard Combo") আর জোড়া দেয় না
export function withVariantLabel(name: string, label?: string | null) {
  const labelWords = nameWords(label ?? "").split(/\s+/).filter(Boolean);
  const baseWords = new Set(nameWords(name).split(/\s+/).filter(Boolean));
  if (!labelWords.length || labelWords.every((word) => baseWords.has(word))) return name;
  return `${name} ${label!.trim()}`;
}

// দোকানের নিজের লেখা শিরোনাম: শুধু কমোডিটি পণ্যে (মধু/গুড়/তেল) দরকার, কারণ ওখানে শিরোনামেই ব্র্যান্ড/জাত থাকে;
// সাধারণ পণ্যে (ফোন, ল্যাপটপ, গ্রাফিক্স কার্ড, ক্যামেরা) পণ্যের নাম + ভার্সন + ব্র্যান্ডই ঠিকানা, দোকানের এলোমেলো
// লেখাটা আবার দেখানোর দরকার নেই
export function storeTitle(product: { commodity?: boolean }, offer: { title?: string | null }) {
  const title = offer.title?.trim();
  return product.commodity && title ? title : null;
}

export function sameProduct(a: { brand: string; name: string }, b: { brand: string; name: string }) {
  const [x, y] = [nameKey(a.brand, a.name), nameKey(b.brand, b.name)].sort((p, q) => p.length - q.length);
  return x === y || (y.startsWith(x) && SIZE_TAIL.test(y.slice(x.length)));
}

const hashKey = (input: string) => {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
};

// দাম বা নাম ধরে সাজানো হয় না — product-ভিত্তিক deterministic hash, যাতে একই দোকানের লোগো সব কার্ডে না আসে এবং সস্তা দোকানও বোঝা না যায়
export function pickSellerPreviews(sellers: Seller[], seed: string, limit = 3): SellerPreview[] {
  return [...sellers]
    .sort(
      (a, b) =>
        Number(Boolean(b.logo)) - Number(Boolean(a.logo)) ||
        hashKey(`${seed}:${a.id}`) - hashKey(`${seed}:${b.id}`),
    )
    .slice(0, limit)
    .map((s) => ({ id: s.id, name: s.name, website: s.website, logo: s.logo ?? null }));
}

export const byPopularity = (a: ProductSummary, b: ProductSummary) => b.product.popularity - a.product.popularity;

// আসল ছাড়ের শতাংশ — dates-এর 250g ভার্সনে DB-তে 1kg অফিসিয়াল দাম থাকায় ও কমোডিটিতে ভিন্ন ব্র্যান্ড হওয়ায় বাদ
export function discountPercent(s: {
  product: Pick<ProductSummary["product"], "category" | "commodity">;
  lowest: number | null;
  compareAt: number | null;
  sellerCount: number;
}): number {
  if (s.product.commodity || s.product.category === "dates" || s.sellerCount < DISCOUNT_MIN_SELLERS) return 0;
  if (!s.lowest || !s.compareAt || s.compareAt <= s.lowest || s.compareAt - s.lowest < DISCOUNT_MIN_SAVE) return 0;
  return Math.round(((s.compareAt - s.lowest) / s.compareAt) * 100);
}

// নামের বন্ধনীর বাংলা অংশ — "Gur (খেজুরের পাটালি গুড়)" → "খেজুরের পাটালি গুড়" (JSON-LD-র alternateName)
export function banglaVariant(name: string) {
  const m = name.match(/\(([^()]*)\)/);
  if (!m) return null;
  const text = m[1].trim();
  return /[\u0980-\u09FF]/.test(text) ? text : null;
}

// স্টকে আছে বা জানা নেই আগে, "আপাতত নেই" শেষে; বাকি ক্রম আগের মতোই থাকে
export const byStock = (a: { inStock: boolean | null }, b: { inStock: boolean | null }) => Number(b.inStock !== false) - Number(a.inStock !== false);

// কার্ডে প্রথম ছবি ভাঙলে পরেরটা দেখাতে তিনটা ছবি রাখা (স্পেক/বিবরণ বাদ, ফাইল হালকা)
export function toCard(summary: ProductSummary): ProductSummary {
  const { id, slug, name, brand, category, releaseYear, popularity, variants, images, tags, commodity } = summary.product;
  return { ...summary, product: { id, slug, name, brand, category, releaseYear, popularity, variants, images: cleanProductImages(images).slice(0, 3), ...(tags?.length ? { tags } : {}), ...(commodity ? { commodity: true } : {}), ...(isComparable(summary.product) ? { comparable: true } : {}) } };
}

// ব্রাউজারে পাঠানোর জন্য সবচেয়ে হালকা কার্ড: ভার্সন, আইডি, বছর, জনপ্রিয়তা, ট্যাগ বাদ
export function toCardSummary(summary: ProductSummary): CardSummary {
  const { slug, name, brand, category, images, commodity } = summary.product;
  return {
    product: {
      slug,
      name,
      brand,
      category,
      ...(commodity ? { commodity: true } : {}),
      images: cleanProductImages(images).slice(0, 2),
    },
    lowest: summary.lowest,
    size: summary.size,
    condition: summary.condition,
    compareAt: summary.compareAt,
    inStock: summary.inStock,
    sellerCount: summary.sellerCount,
    ...(summary.sellers?.length ? { sellers: summary.sellers } : {}),
  };
}

export function lowestOffer(offers: OfferView[]) {
  return offers.filter((offer) => offer.inStock !== false).sort(byPrice)[0] ?? offers.slice().sort(byPrice)[0] ?? null;
}

// দোকানের লেখা "আগের দাম" অফিসিয়াল দামের চেয়ে বেশি হলে বানানো (Dazzle-এ MacBook Air M3: অফিসিয়াল ৳১,৩৪,৯৯৯, "আগে" ৳১,৮৯,৯৯০)
export const realOldPrice = (oldPrice: number | null | undefined, official: number | null | undefined) =>
  oldPrice && (!official || oldPrice <= official) ? oldPrice : null;

export interface RecentDrop {
  productId: string;
  from: number;
  amount: number;
  daysAgo: number;
}

const DHAKA_OFFSET = 6 * 3600000;
// ৳৩৯,৩০০ থেকে ৳৩৯,২৯৯ "দাম কমল" নয়
const MIN_DROP = 10;
const MIN_DROP_SHARE = 0.005;
const dhakaDay = (ms: number) => Math.floor((ms + DHAKA_OFFSET) / 86400000);

// আসল দাম কমা: এখনকার সবচেয়ে কম দামটা কোনো দোকান গত `days` দিনে কমিয়েছে, আর তার ঠিক আগে পণ্যের সবচেয়ে কম দাম এর চেয়ে বেশি ছিল।
// দোকানের নিজের আগের দামের চেয়ে কমতে হবে, তাই নতুন দোকান যোগ হয়ে সস্তা হওয়া ধরা হয় না; আগের হিসাবে এখন স্টকে না থাকা দোকানও থাকে, যাতে ভুল করে বাড়তি "কমেছে" না দেখায়
export function recentDrops(summaries: ProductSummary[], offers: Offer[], history: PricePoint[], days = 7, now = Date.now()): RecentDrop[] {
  const points = new Map<string, PricePoint[]>();
  for (const point of history) points.set(point.offerId, [...(points.get(point.offerId) ?? []), point]);
  for (const list of points.values()) list.sort((a, b) => a.seenAt.localeCompare(b.seenAt));
  // ওই সময়ের ঠিক আগে দোকানের দাম; ইতিহাসের সময়সীমায় কোনো বদল না থাকলে এখনকার দামই তখনকার, আর প্রথম দামের আগে দোকান ছিল না
  const priceBefore = (offer: Offer, time: number) => {
    const list = points.get(offer.id);
    return list ? (list.filter((p) => Date.parse(p.seenAt) < time).at(-1)?.price ?? null) : offer.price;
  };
  const byVariant = new Map<string, Offer[]>();
  for (const offer of offers) byVariant.set(offer.variantId, [...(byVariant.get(offer.variantId) ?? []), offer]);
  const today = dhakaDay(now);
  const drops: RecentDrop[] = [];
  for (const { product, lowest } of summaries) {
    if (!lowest) continue;
    const own = product.variants.flatMap((v) => byVariant.get(v.id) ?? []);
    for (const offer of own.filter((o) => o.inStock !== false && o.price === lowest)) {
      const [previous, last] = points.get(offer.id)?.slice(-2) ?? [];
      if (!previous || !last || last.price !== offer.price || last.price >= previous.price) continue;
      const time = Date.parse(last.seenAt);
      const daysAgo = today - dhakaDay(time);
      if (daysAgo >= days) continue;
      const before = own.map((o) => priceBefore(o, time)).filter((p): p is number => p !== null);
      const from = before.length ? Math.min(...before) : null;
      if (from && from - lowest >= MIN_DROP && from - lowest >= from * MIN_DROP_SHARE) {
        drops.push({ productId: product.id, from, amount: from - lowest, daysAgo });
        break;
      }
    }
  }
  return drops.sort((a, b) => b.amount - a.amount);
}

export interface DayRange {
  day: number;
  low: number;
  high: number;
  lowOfferId: string;
  shops: number;
}

// প্রতিদিন প্রতিটা দোকানের তখনকার দাম (শেষ বদলের দাম চলতে থাকে) থেকে সেদিনের সবচেয়ে কম আর বেশি।
// ইতিহাসে শুধু দাম বদলের দিন থাকে; কোনো দোকানের সময়সীমার ভেতরে বদল না থাকলে তার এখনকার দামই পুরো সময় ধরা হয়
export function dailyRange(history: PricePoint[], offers: { id: string; price: number; inStock?: boolean | null }[], days = 30, now = Date.now()): DayRange[] {
  const start = now - days * 86400000;
  const dayOf = (iso: string) => Math.floor((new Date(iso).getTime() - start) / 86400000);
  const changes = new Map<string, { day: number; price: number }[]>();
  for (const point of history) {
    const list = changes.get(point.offerId) ?? [];
    list.push({ day: Math.max(0, dayOf(point.seenAt)), price: point.price });
    changes.set(point.offerId, list);
  }
  const series = offers.map((offer) => {
    const list = (changes.get(offer.id) ?? []).sort((a, b) => a.day - b.day);
    return { id: offer.id, out: offer.inStock === false, list: list.length ? list : [{ day: 0, price: offer.price }] };
  });
  // আগের দিনের স্টক জানা নেই, তাই শুধু আজকের দিনে "আপাতত নেই" দোকান বাদ (সব দোকানে না থাকলে বাদ নয়)
  const skipOut = series.some((s) => !s.out);
  const result: DayRange[] = [];
  for (let day = 0; day <= days; day++) {
    let low = Infinity;
    let high = -Infinity;
    let lowOfferId = "";
    let shops = 0;
    for (const { id, out, list } of series) {
      if (day === days && out && skipOut) continue;
      const current = list.filter((c) => c.day <= day).at(-1);
      if (!current) continue;
      shops++;
      if (current.price < low) [low, lowOfferId] = [current.price, id];
      high = Math.max(high, current.price);
    }
    if (shops) result.push({ day, low, high, lowOfferId, shops });
  }
  return result;
}

// প্রাইস-লিস্টের অফারের টাইটেল থেকে ব্র্যান্ড চেনা: কমোডিটি পণ্যে প্রতিটা দোকান ভিন্ন ব্র্যান্ডের প্যাক বেচে
// (Danish, Pran, Vitacare, Khaas Food...), দামের পাশে ব্র্যান্ড-ট্যাগ দেখাতে হয়। বড় নাম আগে মেলে,
// নইলে "Ceylon Naturals" এর বদলে "Ceylon" ধরে ফেলত; অ্যাপোস্ট্রফি ফেলে মিলানো হয় ("Farmer's Gold" = "Farmers Gold")
const OFFER_BRANDS = [
  "Khaas Food", "Shosti Food", "Farmer's Gold", "Fit For Life", "Gio Naturals", "Akor Food",
  "Ceylon Naturals", "Ceylon Organic", "Ceylon Tropics", "Naturel Organic", "Coconut Merchant",
  "Lucy Bee", "Modern Herbal", "Green Harvest", "Aarong Dairy", "Meena Sweets", "Sun Premium",
  "Root Premium", "Amader Danadar", "American Gourmet", "Al Shifa", "ACI Pure", "Shukran Pakao",
  "AgriLife", "Happy Life",
  "Danish", "Pran", "Vitacare", "Ashol", "Acure", "Teer", "Fresh", "Foodela", "Rahul", "Sunshine",
  "Radhuni", "Aarong", "Ultra", "Dabur", "Saffola", "Hamdard", "Hosen", "Karkuma", "Shefaa",
  "Amanot", "Modhumoy", "Buniyadi", "Lira", "Pusti", "Rupchanda", "Bashundhara", "ACI", "Tropica", "Eastern",
  "Root", "Ecory",
];

export function offerBrand(title: string): string | null {
  const words = title.toLowerCase().replace(/['’]/g, "").split(/[^a-z0-9]+/).filter(Boolean);
  if (!words.length) return null;
  for (const brand of OFFER_BRANDS) {
    const parts = brand.toLowerCase().replace(/['’]/g, "").split(/[^a-z0-9]+/).filter(Boolean);
    for (let i = 0; i + parts.length <= words.length; i++) {
      if (parts.every((p, j) => words[i + j] === p)) return brand;
    }
  }
  return null;
}
