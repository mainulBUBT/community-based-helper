import type { Lang } from "@/lib/preferences";
import type { Messages } from "@/i18n/bn";
import type { CategoryInfo, Condition, Offer, Product, WarrantyKind } from "@/types/catalog";

export const categoryName = (category: CategoryInfo | undefined, lang: Lang) => (category ? (lang === "en" ? category.nameEn : category.name) : "");

export const categoryFamily = (categories: CategoryInfo[], slug: string) => [slug, ...categories.filter((c) => c.parent === slug).map((c) => c.slug)];

export function belongsToCategory(categories: CategoryInfo[], slug: string, product: Pick<Product, "category" | "slug">) {
  const collection = categories.find((c) => c.slug === slug)?.collection;
  return collection ? collection.includes(product.slug) : categoryFamily(categories, slug).includes(product.category);
}

export const DEFAULT_CONDITIONS: Condition[] = ["official", "unofficial"];

export const categoryConditions = (category: CategoryInfo | undefined) => (category?.conditions?.length ? category.conditions : DEFAULT_CONDITIONS);

export const isReplica = (condition: Condition) => condition === "replica" || condition === "replica_premium";

// ওয়ারেন্টি নেই এমন ক্যাটাগরিতে (জুতা) official মানে আসল পণ্য, "ব্র্যান্ড ওয়ারেন্টি" নয়
export const conditionLabel = (t: Messages, condition: Condition, warranty: boolean) => (condition === "official" && !warranty ? t.conditionOriginal : t.condition[condition]);

const WARRANTY_TONE: Record<WarrantyKind, "ok" | "gold" | "brand" | "neutral"> = { brand: "ok", service: "gold", shop: "gold", no_warranty: "neutral", unknown: "neutral" };

export const warrantyTone = (offer: Offer, warranty = true) => {
  const kind = offer.warrantyKind ?? "unknown";
  if (kind === "unknown") {
    if (!warranty || offer.condition === "used" || isReplica(offer.condition)) return undefined;
    return "neutral";
  }
  return WARRANTY_TONE[kind];
};

// দোকানের ঘোষিত warranty (offer-এ থাকলে); না জানা থাকলে অনুমান নয়, "ওয়ারেন্টি জেনে নিন"
export function warrantyLabel(t: Messages, offer: Offer, warranty: boolean, num: (n: number) => string) {
  const kind = offer.warrantyKind;
  if (kind && kind !== "unknown") {
    const base =
      kind === "no_warranty" || !offer.warrantyMonths
        ? t.product.warrantyKinds[kind]
        : t.product.warrantyWithPeriod(t.product.warrantyKinds[kind], offer.warrantyMonths % 12 === 0 ? t.product.years(num(offer.warrantyMonths / 12)) : t.product.months(num(offer.warrantyMonths)));
    return offer.replacementDays ? `${base} · ${t.product.replacementDays(num(offer.replacementDays))}` : base;
  }
  if (!warranty || offer.condition === "used" || isReplica(offer.condition)) return conditionLabel(t, offer.condition, warranty);
  return t.product.warrantyKinds.unknown;
}

// উপরের badge-এ ওয়ারেন্টির ধরন (ব্র্যান্ড/সার্ভিস/দোকান/নেই/জানা নেই) — মেয়াদ ও replacement নিচের ShieldCheck লাইনে
export function warrantyBadgeLabel(t: Messages, offer: Offer, warranty: boolean) {
  if (offer.warrantyKind === "no_warranty") return t.product.warrantyKinds.no_warranty;
  if (offer.warrantyKind === "brand") return warranty ? t.product.warrantyKinds.brand : t.conditionOriginal;
  if (offer.warrantyKind === "service" || offer.warrantyKind === "shop") return t.product.warrantyKinds[offer.warrantyKind];
  if (!warranty || offer.condition === "used" || isReplica(offer.condition)) return conditionLabel(t, offer.condition, warranty);
  return t.product.warrantyKinds.unknown;
}

// প্রতি-অফারের (product basis) ShieldCheck লাইনের পরিষ্কার warranty ও replacement তথ্য;
// পাতা থেকে auto-scrape করা এলোমেলো warrantyNote দেখানো হয় না
export function warrantyDetails(t: Messages, offer: Offer, num: (n: number) => string): string[] {
  if (offer.warrantySource === "admin" && offer.warrantyNote) return [offer.warrantyNote];
  const parts: string[] = [];
  const kind = offer.warrantyKind;
  if (kind && kind !== "unknown" && kind !== "no_warranty") {
    if (offer.warrantyMonths) {
      const period = offer.warrantyMonths % 12 === 0 ? t.product.years(num(offer.warrantyMonths / 12)) : t.product.months(num(offer.warrantyMonths));
      parts.push(t.product.warrantyWithPeriod(t.product.warrantyKinds[kind], period));
    } else {
      parts.push(t.product.warrantyKinds[kind]);
    }
  }
  if (offer.replacementDays) {
    parts.push(t.product.replacementDays(num(offer.replacementDays)));
  }
  return parts;
}
