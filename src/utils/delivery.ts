import type { Offer, SellerDelivery } from "@/types/catalog";

export interface DeliveryCharge {
  dhaka: number | null;
  outside: number | null;
  // দোকান রেঞ্জ দিলে উপরের মান; না থাকলে null
  dhakaMax?: number | null;
  outsideMax?: number | null;
}

// max min-এর চেয়ে বড় না হলে রেঞ্জ হিসেবে অর্থহীন
const withMax = (min: number | null, max: number | null | undefined) => (min != null && max != null && max > min ? max : null);

export const deliveryCharge = (value: DeliveryCharge | null | undefined): DeliveryCharge | null => {
  if (!value) return null;
  if (value.dhaka == null && value.outside == null) return null;
  return {
    dhaka: value.dhaka ?? null,
    outside: value.outside ?? null,
    dhakaMax: withMax(value.dhaka ?? null, value.dhakaMax),
    outsideMax: withMax(value.outside ?? null, value.outsideMax),
  };
};

// এই পণ্যের শ্রেণির জন্য দোকানের চার্জ: শেষ মেলা rule জেতে, না মিললে base; অজানা হলে null
export function deliveryChargesFor(delivery: SellerDelivery | null | undefined, deliveryClass: string | null | undefined): DeliveryCharge | null {
  if (!delivery) return null;
  const rules = (delivery.rules ?? []).filter((rule) => rule.if?.deliveryClass && rule.if.deliveryClass === deliveryClass);
  const rule = rules.at(-1);
  // শ্রেণির rule মিললে সেটাই পূর্ণ উত্তর — rule-এ যেটা লেখা নেই সেটা অজানা, base থেকে ধরিয়ে দেওয়া হয় না
  // (Apple Gadgets: device-এ শুধু বাইরে ২২০ জানা; ঢাকার base ৬০ accessory-এর, device-এর নয়)
  if (rule) {
    return deliveryCharge({
      dhaka: rule.free ? 0 : (rule.dhaka ?? null),
      outside: rule.free ? 0 : (rule.outside ?? null),
      dhakaMax: rule.free ? 0 : rule.dhakaMax,
      outsideMax: rule.free ? 0 : rule.outsideMax,
    });
  }
  return deliveryCharge({ dhaka: delivery.dhaka, outside: delivery.outside, dhakaMax: delivery.dhakaMax, outsideMax: delivery.outsideMax });
}

// শুধু ঢাকার চার্জ (চিপে ব্যবহার)
export const deliveryChargeFor = (delivery: SellerDelivery | null | undefined, deliveryClass: string | null | undefined) => deliveryChargesFor(delivery, deliveryClass)?.dhaka ?? null;

// পণ্যের অফারে যাচাই করা চার্জ আগে; না থাকলে দোকানের নীতি/শ্রেণির rule।
// ঘর ধরে ধরে মেশানো হয়: অফারে শুধু বাইরের চার্জ থাকলে ঢাকার মান rule/base থেকেই আসে,
// নইলে accessory-র ৳৬০ ঢাকার চার্জ একটা base ৳১৩০-এ ঢেকে যেত।
export function offerDeliveryCharges(
  offer: Pick<Offer, "deliveryDhaka" | "deliveryOutside">,
  delivery: SellerDelivery | null | undefined,
  deliveryClass: string | null | undefined,
): DeliveryCharge | null {
  const tier = deliveryChargesFor(delivery, deliveryClass);
  // অফারের যাচাই করা মান থাকলে সেটাই একক সংখ্যা; রেঞ্জ তখনই যখন শ্রেণির rule থেকে আসে
  return deliveryCharge({
    dhaka: offer.deliveryDhaka ?? tier?.dhaka ?? null,
    outside: offer.deliveryOutside ?? tier?.outside ?? null,
    dhakaMax: offer.deliveryDhaka != null ? null : tier?.dhakaMax,
    outsideMax: offer.deliveryOutside != null ? null : tier?.outsideMax,
  });
}

// পণ্যের পাতার চিপে দেখানোর জন্য সব দোকানের চার্জের রেঞ্জ; কোনো মান না থাকলে null
export function deliveryChargeRange(charges: number[]): { min: number; max: number } | null {
  if (!charges.length) return null;
  const min = Math.min(...charges);
  const max = Math.max(...charges);
  return { min, max };
}
