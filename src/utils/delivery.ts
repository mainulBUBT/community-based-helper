import type { SellerDelivery } from "@/types/catalog";

// এই পণ্যের শ্রেণির জন্য দোকানের চার্জ: শেষ মেলা rule জেতে, না মিললে base; অজানা হলে null
export function deliveryChargesFor(delivery: SellerDelivery | null | undefined, deliveryClass: string | null | undefined): { dhaka: number | null; outside: number | null } | null {
  if (!delivery) return null;
  const rules = (delivery.rules ?? []).filter((rule) => rule.if?.deliveryClass && rule.if.deliveryClass === deliveryClass);
  const rule = rules.at(-1);
  const dhaka = rule?.free ? 0 : (rule?.dhaka ?? delivery.dhaka);
  const outside = rule?.free ? 0 : (rule?.outside ?? delivery.outside);
  if (dhaka == null && outside == null) return null;
  return { dhaka: dhaka ?? null, outside: outside ?? null };
}

// শুধু ঢাকার চার্জ (চিপে ব্যবহার)
export const deliveryChargeFor = (delivery: SellerDelivery | null | undefined, deliveryClass: string | null | undefined) => deliveryChargesFor(delivery, deliveryClass)?.dhaka ?? null;

// পণ্যের পাতার চিপে দেখানোর জন্য সব দোকানের চার্জের রেঞ্জ; কোনো মান না থাকলে null
export function deliveryChargeRange(charges: number[]): { min: number; max: number } | null {
  if (!charges.length) return null;
  const min = Math.min(...charges);
  const max = Math.max(...charges);
  return { min, max };
}
