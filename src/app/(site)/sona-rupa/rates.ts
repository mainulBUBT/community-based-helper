import type { OfferView, PricePoint, Seller } from "@/types/catalog";
import ratesData from "../../../../data/rates/sona-rupa.json";

export const VORI_GRAMS = 11.664;

// বাজুসের ঘোষণা data/rates/sona-rupa.json-এ থাকে — workers/jobs/sona-rupa.ts দিনে দুইবার bajus.org পড়ে হালনাগাদ করে
export const NOTICE_DATE = ratesData.noticeDate;
export const NOTICE_SOURCE = ratesData.noticeSource;
export const CHECKED_AT = ratesData.checkedAt;
export const UPDATED_LABEL = new Intl.DateTimeFormat("bn-BD", { day: "numeric", month: "long", year: "numeric" }).format(
  new Date(`${NOTICE_DATE}T12:00:00+06:00`),
);
// বাজুসের ঘোষণা পুরনো হলেও আমাদের শেষ যাচাই আলাদা দিনের হতে পারে — দুটোই দেখানো জরুরি, নইলে ডেটা পুরনো মনে হয়
export const CHECKED_LABEL = new Intl.DateTimeFormat("bn-BD", { day: "numeric", month: "long", year: "numeric" }).format(
  new Date(CHECKED_AT),
);

export const WORLD = ratesData.world;
export const OZ_GRAMS = 31.1035;

export interface MetalRate {
  id: string;
  name: string;
  short: string;
  kind: "gold" | "silver";
  karat: number | null;
  gram: number; // বাজুসের ঘোষিত প্রতি গ্রাম দাম
  vori: number;
  change: number | null; // আগের ঘোষণা থেকে ভরি-দরের পার্থক্য; কমলে ধনাত্মক
}

// নামগুলো মানুষ যেভাবে বলে — "২২ ক্যারেট সোনা" (বাজুসের আমলাতান্ত্রিক "ভারী ওজন/পরিমিত" নয়); দেশি পদ্ধতির নির্দিষ্ট ক্যারেট নেই
const RATE_META: Omit<MetalRate, "gram" | "vori" | "change">[] = [
  { id: "sonar-22-karet", name: "২২ ক্যারেট সোনা", short: "সোনা · ২২ ক্যারেট", kind: "gold", karat: 22 },
  { id: "sonar-21-karet", name: "২১ ক্যারেট সোনা", short: "সোনা · ২১ ক্যারেট", kind: "gold", karat: 21 },
  { id: "sonar-18-karet", name: "১৮ ক্যারেট সোনা", short: "সোনা · ১৮ ক্যারেট", kind: "gold", karat: 18 },
  { id: "sonar-procholito", name: "দেশি পদ্ধতির সোনা", short: "সোনা · দেশি পদ্ধতি", kind: "gold", karat: null },
  { id: "rupa-22-karet", name: "২২ ক্যারেট রূপা", short: "রূপা · ২২ ক্যারেট", kind: "silver", karat: 22 },
  { id: "rupa-21-karet", name: "২১ ক্যারেট রূপা", short: "রূপা · ২১ ক্যারেট", kind: "silver", karat: 21 },
  { id: "rupa-18-karet", name: "১৮ ক্যারেট রূপা", short: "রূপা · ১৮ ক্যারেট", kind: "silver", karat: 18 },
  { id: "rupa-procholito", name: "দেশি পদ্ধতির রূপা", short: "রূপা · দেশি পদ্ধতি", kind: "silver", karat: null },
];

type RatesRecord = typeof ratesData.rates;
const gramOf = (id: string, record: RatesRecord = ratesData.rates) => record[id as keyof RatesRecord];

const previousEntry = ratesData.history.length >= 2 ? ratesData.history[ratesData.history.length - 2] : null;

export const RATES: MetalRate[] = RATE_META.map((meta) => {
  const gram = gramOf(meta.id);
  const vori = Math.round(gram * VORI_GRAMS);
  const prevGram = previousEntry ? gramOf(meta.id, previousEntry.rates) : undefined;
  return { ...meta, gram, vori, change: prevGram != null ? Math.round(prevGram * VORI_GRAMS) - vori : null };
});

export const rateById = (id: string) => RATES.find((r) => r.id === id) ?? RATES[0];

export const perGram = (vori: number) => Math.round(vori / VORI_GRAMS);
export const perAna = (vori: number) => Math.round(vori / 16);
export const perRati = (vori: number) => Math.round(vori / 96);

export const OLD_GOLD_CUT = 0.06;
export const oldGoldValue = (vori: number) => Math.round(vori * (1 - OLD_GOLD_CUT));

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
  logo: "/sellers/bajus.png", // bajus.org-এর আসল প্রতীক — public/sellers-এ রাখা
};

export const historyFor = (rate: MetalRate): PricePoint[] => {
  const points = ratesData.history
    .filter((entry) => gramOf(rate.id, entry.rates) != null)
    .map((entry) => ({
      offerId: `bajus-${rate.id}`,
      price: Math.round(gramOf(rate.id, entry.rates) * VORI_GRAMS),
      seenAt: new Date(`${entry.date}T12:00:00+06:00`).toISOString(),
    }));
  // দ্বিতীয় ঘোষণা জমার আগে সমান রেখা — বদল এখনো ধরা পড়েনি, ভুয়া ওঠানামা দেখানো হয় না
  if (points.length < 2) {
    const yesterday = new Date(Date.now() - 86400000).toISOString();
    return [{ offerId: `bajus-${rate.id}`, price: rate.vori, seenAt: yesterday }, ...points];
  }
  return points;
};

export const offerFor = (rate: MetalRate): OfferView => ({
  id: `bajus-${rate.id}`,
  variantId: "bajus-rate",
  sellerId: BAJUS.id,
  condition: "official",
  region: null,
  price: rate.vori,
  oldPrice: rate.change != null && rate.change !== 0 ? rate.vori + rate.change : null,
  inStock: true,
  url: "https://bajus.org/gold-price/",
  title: "বাজুস ঘোষিত সর্বোচ্চ খুচরা মূল্য",
  brand: null,
  source: "admin",
  published: true,
  checkedAt: CHECKED_AT,
  seller: BAJUS,
  promos: [],
});
