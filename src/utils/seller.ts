import type { Lang } from "@/lib/preferences";
import type { Seller } from "@/types/catalog";

export interface SellerChannels {
  online: boolean;
  market: boolean;
  facebook: boolean;
}

export function sellerChannels(seller: Seller): SellerChannels {
  return {
    online: seller.kind === "website" || Boolean(seller.website?.trim()),
    // শুধু খালি "Dhaka" area থাকলেই মার্কেট ধরা হয় না — আসল ঠিকানা বা kind="shop" লাগবে
    market: seller.kind === "shop" || Boolean(seller.address?.trim()),
    facebook: seller.kind === "group" || Boolean(seller.facebook?.trim()),
  };
}

const GENERIC_AREA = /^(dhaka(\s+city)?|dhaka\s*,\s*(bd|bd-c|bangladesh|dhaka|dhaka division))$/i;

const MARKET_LANDMARKS: [RegExp, string, string][] = [
  [/\bbashundhara\s+city\b/i, "বসুন্ধরা সিটি, ঢাকা", "Bashundhara City, Dhaka"],
  [/\bjamuna\s+future\s+park\b/i, "যমুনা ফিউচার পার্ক, ঢাকা", "Jamuna Future Park, Dhaka"],
  [/\bmultiplan\b/i, "মাল্টিপ্ল্যান, ঢাকা", "Multiplan, Dhaka"],
  [/\bmotalib\s+plaza\b/i, "মোতালিব প্লাজা, ঢাকা", "Motalib Plaza, Dhaka"],
];

export function sellerAreaLabel(seller: Seller, lang: Lang = "en"): string | null {
  const rawArea = seller.area?.trim() ?? "";
  const rawAddr = seller.address?.trim() ?? "";
  const dhakaLabel = lang === "bn" ? "ঢাকা" : "Dhaka";

  if (!rawArea || GENERIC_AREA.test(rawArea)) {
    for (const [pattern, bnLabel, enLabel] of MARKET_LANDMARKS) {
      if (pattern.test(rawAddr)) return lang === "bn" ? bnLabel : enLabel;
    }
    if (rawArea) return dhakaLabel;
    if (/\bdhaka\b/i.test(rawAddr)) return dhakaLabel;
    const firstPart = rawAddr.split(/[;\n]+/)[0]?.trim();
    return firstPart || null;
  }

  return rawArea
    .replace(/,\s*(dhaka division|bangladesh|bd-c|bd)$/i, "")
    .replace(/^dhaka city$/i, dhakaLabel)
    .trim() || null;
}
