import type { OfferView, PricePoint, Seller } from "@/types/catalog";

export const VORI_GRAMS = 11.664;
export const UPDATED_LABEL = "৯ ডিসেম্বর";

export interface MetalRate {
  id: string;
  name: string;
  short: string;
  kind: "gold" | "silver";
  karat: number | null;
  vori: number;
  drop: number | null;
}

export const RATES: MetalRate[] = [
  { id: "sonar-bhari-ozon-22-karet", name: "স্বর্ণ — ভারী ওজন (২২ ক্যারেট)", short: "ভারী ওজন · ২২ ক্যারেট", kind: "gold", karat: 22, vori: 130921, drop: null },
  { id: "sonar-premium-21-5-karet", name: "স্বর্ণ — প্রিমিয়াম (২১.৫ ক্যারেট)", short: "প্রিমিয়াম · ২১.৫ ক্যারেট", kind: "gold", karat: 21.5, vori: 127293, drop: 458 },
  { id: "sonar-sadharon-21-karet", name: "স্বর্ণ — সাধারণ (২১ ক্যারেট)", short: "সাধারণ · ২১ ক্যারেট", kind: "gold", karat: 21, vori: 124271, drop: null },
  { id: "sonar-parimit-18-karet", name: "স্বর্ণ — পরিমিত (১৮ ক্যারেট)", short: "পরিমিত · ১৮ ক্যারেট", kind: "gold", karat: 18, vori: 106841, drop: null },
  { id: "rupar-bhari", name: "রূপা — ভারী", short: "রূপা ভারী", kind: "silver", karat: null, vori: 1739, drop: 3 },
  { id: "rupar-sadharon", name: "রূপা — সাধারণ", short: "রূপা সাধারণ", kind: "silver", karat: null, vori: 1697, drop: null },
];

export const rateById = (id: string) => RATES.find((r) => r.id === id) ?? RATES[0];

export const perGram = (vori: number) => Math.round(vori / VORI_GRAMS);
export const perAna = (vori: number) => Math.round(vori / 16);
export const perRati = (vori: number) => Math.round(vori / 96);

export const OLD_GOLD_CUT = 0.06;
export const oldGoldValue = (vori: number) => Math.round(vori * (1 - OLD_GOLD_CUT));

export const WORLD = { usdPerOz: 2640, bdtPerUsd: 122 };
export const OZ_GRAMS = 31.1035;

export const worldPerGramPure = Math.round((WORLD.usdPerOz / OZ_GRAMS) * WORLD.bdtPerUsd);
export const worldVoriEquivalent = (rate: MetalRate) =>
  rate.karat ? Math.round(worldPerGramPure * (rate.karat / 24) * VORI_GRAMS) : null;
export const premiumOverWorld = (rate: MetalRate) => {
  const world = worldVoriEquivalent(rate);
  return world ? Math.round(((rate.vori - world) / world) * 100) : null;
};

export const BAJUS: Seller = {
  id: "bajus",
  name: "বাজুস",
  kind: "website",
  website: "https://bajus.org",
  phone: null,
  whatsapp: null,
  facebook: null,
  area: null,
  verified: true,
  active: true,
  logo: null,
};

export const historyFor = (rate: MetalRate): PricePoint[] => {
  const end = rate.vori;
  const move = rate.drop ?? Math.max(1, Math.round(end * 0.002));
  const start = end + move;
  return WEEK_SHAPE.map((wobble, i) => {
    const step = i / (WEEK_SHAPE.length - 1);
    const price = i === WEEK_SHAPE.length - 1 ? end : Math.round(start + (end - start) * step + wobble);
    return { offerId: `demo-${rate.id}`, price, seenAt: new Date(Date.now() - (WEEK_SHAPE.length - 1 - i) * 86400000).toISOString() };
  });
};

const WEEK_SHAPE = [340, -180, 220, -260, 160, -120, 0];

export const offerFor = (rate: MetalRate): OfferView => ({
  id: `demo-${rate.id}`,
  variantId: "demo",
  sellerId: BAJUS.id,
  condition: "official",
  region: null,
  price: rate.vori,
  oldPrice: rate.drop ? rate.vori + rate.drop : null,
  inStock: true,
  url: "https://bajus.org/gold-price/",
  title: "বাজুস ঘোষিত সর্বোচ্চ খুচরা মূল্য",
  brand: null,
  source: "admin",
  published: true,
  checkedAt: new Date().toISOString(),
  seller: BAJUS,
  promos: [],
});
