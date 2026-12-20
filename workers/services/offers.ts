import { bn } from "../lib/bn";
import { all, db, must } from "../lib/db";
import type { ParsedWarranty } from "../lib/price";
import type { PageOffer } from "../lib/variants";
import type { SellerDelivery } from "../../src/types/catalog";
import { offerBrand } from "../../src/utils/catalog";
import { closeAnomaly, enqueue, pendingAnomaly, rejectedAnomaly } from "./review";

const JUMP = 0.6;
// আসল দামের ২০%-এরও কম অংক সাধারণত বুকিং বা কিস্তির টাকা, দাম নয় — আগের দামই থাকে
const DEPOSIT = 0.2;
const MAX_IMAGES = 4;

interface VariantWithImages {
  product_id: string;
  products: { images: string[] | null } | null;
}

export async function saveProductImage(variantId: string, image: string | null) {
  if (!image || !/^https:\/\/[^\s"'<>]+$/i.test(image) || image.length > 1000) return;
  const row = await must(
    db().from("variants").select("product_id, products(images)").eq("id", variantId).maybeSingle<VariantWithImages>(),
  );
  const images = row?.products?.images ?? [];
  if (!row || images.includes(image) || images.length >= MAX_IMAGES) return;
  await must(db().from("products").update({ images: [...images, image] }).eq("id", row.product_id));
}

export interface TrackedOffer {
  id: string;
  variantId: string;
  sellerId: string;
  url: string;
  price: number;
  productLabel: string;
  sellerName: string;
  hidden: boolean;
}

export type SaveResult = "changed" | "same" | "anomaly" | "booking";

export async function refreshOffer(offer: TrackedOffer, found: PageOffer): Promise<SaveResult> {
  const checked = { variant_key: found.key, checked_at: new Date().toISOString() };
  // বুকিংয়ের অংক আসল দাম নয়, তাই "যাচাই হয়েছে" সময়ও বদলায় না
  if (found.price <= offer.price * DEPOSIT) return "booking";
  if (Math.abs(found.price - offer.price) / offer.price > JUMP) {
    // অ্যাডমিন এই অংকটা আগেই ভুল বলেছেন: আগের দাম দেখানো চলুক, আবার লুকানো বা যাচাইয়ে পাঠানো নয়
    if (await rejectedAnomaly(offer.id, found.price)) {
      await must(db().from("offers").update(checked).eq("id", offer.id));
      return "same";
    }
    if (!(await pendingAnomaly(offer.id))) {
      const change = Math.round(((found.price - offer.price) / offer.price) * 100);
      await enqueue("anomaly", {
        offerId: offer.id,
        url: offer.url,
        product: offer.productLabel,
        seller: offer.sellerName,
        from: String(offer.price),
        to: String(found.price),
        oldPrice: found.oldPrice ? String(found.oldPrice) : "",
        reason: `দাম ${bn(Math.abs(change))}% ${change > 0 ? "বেড়েছে" : "কমেছে"}, একবারে এতটা বদল সাধারণত হয় না`,
      });
    }
    // এতটা লাফানো দাম সাইটে দেখাবে না — যাচাই শেষে অনুমোদন/প্রত্যাখ্যান অনুযায়ী ফিরবে
    await must(db().from("offers").update({ ...checked, published: false }).eq("id", offer.id));
    return "anomaly";
  }
  const hidden = offer.hidden && (await pendingAnomaly(offer.id));
  await must(
    db()
      .from("offers")
      .update({
        ...checked,
        price: found.price,
        old_price: found.oldPrice,
        in_stock: found.inStock,
        ...(found.region ? { region: found.region } : {}),
        ...(hidden ? { published: true } : {}),
      })
      .eq("id", offer.id),
  );
  if (hidden) await closeAnomaly(offer.id);
  return found.price === offer.price ? "same" : "changed";
}

export interface NewOffer {
  variantId: string;
  sellerId: string;
  condition: string;
  url: string;
  // দোকানে পণ্যটির নিজের নাম; কমোডিটি পণ্যে ব্র্যান্ড এখানেই থাকে
  title?: string;
}

export async function upsertOffer(target: NewOffer, found: Pick<PageOffer, "price" | "oldPrice" | "inStock"> & Partial<Pick<PageOffer, "key" | "region">>): Promise<string | null> {
  const brand = target.title ? offerBrand(target.title) : null;
  const row = await must(
    db()
      .from("offers")
      .upsert(
        {
          variant_id: target.variantId,
          seller_id: target.sellerId,
          condition: target.condition,
          region: found.region ?? null,
          price: found.price,
          old_price: found.oldPrice,
          in_stock: found.inStock,
          url: target.url,
          ...(target.title ? { title: target.title, ...(brand && { brand }) } : {}),
          variant_key: found.key ?? null,
          source: "site",
          published: true,
          checked_at: new Date().toISOString(),
        },
        { onConflict: "variant_id,seller_id,condition" },
      )
      .select("id")
      .maybeSingle<{ id: string }>(),
  );
  return row?.id ?? null;
}

// দোকান+পণ্যের জোড়ায় পাওয়া চার্জ ওই অফারে বসে (দোকানের এক নীতি ভাঙে না); admin-এর হাতে বসানো বদলায় না
export async function saveOfferDelivery(offerIds: string[], found: Partial<SellerDelivery>, source: "page" | "ai") {
  if (!offerIds.length || (found.dhaka == null && found.outside == null)) return;
  const rows = (await must(db().from("offers").select("id, delivery_source").in("id", offerIds))) as { id: string; delivery_source: string | null }[];
  const checkedAt = new Date().toISOString();
  for (const row of rows) {
    if (row.delivery_source === "admin" || (row.delivery_source === "page" && source === "ai")) continue;
    await must(
      db()
        .from("offers")
        .update({
          ...(found.dhaka != null ? { delivery_dhaka: found.dhaka } : {}),
          ...(found.outside != null ? { delivery_outside: found.outside } : {}),
          delivery_source: source,
          delivery_checked_at: checkedAt,
        })
        .eq("id", row.id),
    );
  }
}

// পণ্যের পাতায় পাওয়া warranty অফারে বসে; আগের ঘোষিত তথ্য (migration/admin) অক্ষত
export async function saveOfferWarranty(offerIds: string[], found: ParsedWarranty) {
  if (!offerIds.length) return;
  const rows = (await must(db().from("offers").select("id, warranty_kind, warranty_source").in("id", offerIds))) as {
    id: string;
    warranty_kind: string | null;
    warranty_source: string | null;
  }[];
  const checkedAt = new Date().toISOString();
  for (const row of rows) {
    if (row.warranty_source === "admin" || (row.warranty_kind && row.warranty_kind !== "unknown")) continue;
    await must(
      db()
        .from("offers")
        .update({
          warranty_kind: found.kind,
          ...(found.months != null ? { warranty_months: found.months } : {}),
          ...(found.replacementDays != null ? { replacement_days: found.replacementDays } : {}),
          warranty_note: found.note,
          warranty_source: "page",
          warranty_checked_at: checkedAt,
        })
        .eq("id", row.id),
    );
  }
}

export async function markGone(offerIds: string[]) {
  await must(db().from("offers").update({ in_stock: false, checked_at: new Date().toISOString() }).in("id", offerIds));
}

export async function offerSlots(): Promise<Set<string>> {
  const rows = await all<{ variant_id: string; seller_id: string; condition: string }>((from, to) =>
    db().from("offers").select("variant_id, seller_id, condition").order("id").range(from, to),
  );
  return new Set(rows.map((r) => slot(r.variant_id, r.seller_id, r.condition)));
}

export interface KnownPrice {
  price: number;
  condition: string;
}

// প্রতি ভ্যারিয়েন্টে সাইটে দেখানো দামগুলো — নতুন দোকানের দাম এর সাথে মিলিয়ে দেখা হয়; লুকানো (সন্দেহজনক) দাম বাদ
export async function variantPrices(): Promise<Map<string, KnownPrice[]>> {
  const rows = await all<{ variant_id: string; price: number; condition: string }>((from, to) =>
    db().from("offers").select("variant_id, price, condition").eq("published", true).order("id").range(from, to),
  );
  const map = new Map<string, KnownPrice[]>();
  for (const { variant_id, price, condition } of rows) {
    const list = map.get(variant_id);
    if (list) list.push({ price, condition });
    else map.set(variant_id, [{ price, condition }]);
  }
  return map;
}

export const slot = (variantId: string, sellerId: string, condition: string) => `${variantId}|${sellerId}|${condition}`;
