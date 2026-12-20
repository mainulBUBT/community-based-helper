import type { Offer, SellerDelivery } from "@/types/catalog";

export interface DeliveryCharge {
  dhaka: number | null;
  outside: number | null;
}

export const deliveryCharge = (value: DeliveryCharge | null | undefined): DeliveryCharge | null => {
  if (!value) return null;
  if (value.dhaka == null && value.outside == null) return null;
  return { dhaka: value.dhaka ?? null, outside: value.outside ?? null };
};

// এই পণ্যের শ্রেণির জন্য দোকানের চার্জ: শেষ মেলা rule জেতে, না মিললে base; অজানা হলে null
export function deliveryChargesFor(delivery: SellerDelivery | null | undefined, deliveryClass: string | null | undefined): DeliveryCharge | null {
  if (!delivery) return null;
  const rules = (delivery.rules ?? []).filter((rule) => rule.if?.deliveryClass && rule.if.deliveryClass === deliveryClass);
  const rule = rules.at(-1);
  const dhaka = rule?.free ? 0 : (rule?.dhaka ?? delivery.dhaka);
  const outside = rule?.free ? 0 : (rule?.outside ?? delivery.outside);
  return deliveryCharge({ dhaka, outside });
}

// শুধু ঢাকার চার্জ (চিপে ব্যবহার)
export const deliveryChargeFor = (delivery: SellerDelivery | null | undefined, deliveryClass: string | null | undefined) => deliveryChargesFor(delivery, deliveryClass)?.dhaka ?? null;

// পণ্যের অফারে যাচাই করা চার্জ আগে; না থাকলে দোকানের নীতি/শ্রেণির rule
export function offerDeliveryCharges(
  offer: Pick<Offer, "deliveryDhaka" | "deliveryOutside">,
  delivery: SellerDelivery | null | undefined,
  deliveryClass: string | null | undefined,
): DeliveryCharge | null {
  const verified = deliveryCharge({ dhaka: offer.deliveryDhaka ?? null, outside: offer.deliveryOutside ?? null });
  return verified ?? deliveryChargesFor(delivery, deliveryClass);
}

// পণ্যের পাতার চিপে দেখানোর জন্য সব দোকানের চার্জের রেঞ্জ; কোনো মান না থাকলে null
export function deliveryChargeRange(charges: number[]): { min: number; max: number } | null {
  if (!charges.length) return null;
  const min = Math.min(...charges);
  const max = Math.max(...charges);
  return { min, max };
}
