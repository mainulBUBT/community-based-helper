import type { AuditEntry, Job, JobRun, ReviewItem } from "@/types/admin";
import type { CategoryInfo, Offer, PricePoint, Product, Promo, Seller, SellerDelivery, SpecGroup, Variant, VariantAttributes } from "@/types/catalog";
import { safeUrl } from "@/utils/url";
import { canonicalRegion } from "@/utils/region";

type Row = Record<string, unknown>;

const str = (value: unknown) => (value == null ? null : String(value));

export const toVariant = (row: Row): Variant => ({
  id: String(row.id),
  label: String(row.label),
  attributes: (row.attributes as VariantAttributes | undefined) ?? {},
  officialPrice: (row.official_price as number | null) ?? null,
  sku: str(row.sku),
});

export const toCategory = (row: Row): CategoryInfo => ({
  slug: String(row.slug),
  name: String(row.name),
  nameEn: String(row.name_en),
  icon: String(row.icon ?? "package"),
  axes: (row.variant_axes as CategoryInfo["axes"] | undefined) ?? [],
  parent: str(row.parent),
  position: Number(row.position ?? 0),
  active: Boolean(row.active),
  warranty: row.warranty !== false,
  conditions: row.conditions as CategoryInfo["conditions"],
  verifyNote: row.verify_note === true,
  qualityNote: row.quality_note === true,
  showOnHome: row.show_on_home !== false,
  collection: (row.collection_products as string[] | null | undefined) ?? undefined,
  deliveryClass: str(row.delivery_class) as CategoryInfo["deliveryClass"],
});

export const toProduct = (row: Row): Product => ({
  id: String(row.id),
  slug: String(row.slug),
  name: String(row.name),
  brand: String(row.brand),
  category: row.category as Product["category"],
  deliveryClass: str(row.delivery_class) as Product["deliveryClass"],
  releaseYear: (row.release_year as number | null) ?? null,
  popularity: Number(row.popularity ?? 0),
  variants: ((row.variants as Row[] | undefined) ?? [])
    .sort((a, b) => Number(a.position ?? 0) - Number(b.position ?? 0))
    .map(toVariant),
  images: ((row.images as string[] | undefined) ?? []).map((src) => safeUrl(src)).filter((src): src is string => Boolean(src)),
  colors: (row.colors as string[] | undefined) ?? [],
  regions: [...new Set(((row.regions as string[] | undefined) ?? []).map(canonicalRegion).filter((r): r is string => Boolean(r)))],
  tags: (row.tags as string[] | undefined) ?? [],
  commodity: row.commodity === true,
  description: str(row.description),
  descriptionEn: str(row.description_en),
  specs: Array.isArray(row.specs) ? (row.specs as SpecGroup[]) : [],
  specsSource: safeUrl(row.specs_source),
  active: row.active !== false,
});

export const toSeller = (row: Row): Seller => ({
  id: String(row.id),
  name: String(row.name),
  kind: row.kind as Seller["kind"],
  website: safeUrl(row.website),
  phone: str(row.phone),
  whatsapp: str(row.whatsapp),
  facebook: safeUrl(row.facebook),
  area: str(row.area),
  address: str(row.address),
  affiliateCode: str(row.affiliate_code),
  verified: Boolean(row.verified),
  active: Boolean(row.active),
  delivery: (() => {
    const raw = row.delivery as SellerDelivery | null | undefined;
    if (!raw) return null;
    return Array.isArray(raw.links)
      ? { ...raw, links: raw.links.map((link) => ({ ...link, url: link.url ? safeUrl(link.url) : link.url })) }
      : raw;
  })(),
});

export const fromSeller = (seller: Omit<Seller, "id">) => ({
  name: seller.name,
  kind: seller.kind,
  website: seller.website,
  phone: seller.phone,
  whatsapp: seller.whatsapp,
  facebook: seller.facebook,
  area: seller.area,
  address: seller.address ?? null,
  affiliate_code: seller.affiliateCode?.trim() || null,
  verified: seller.verified,
  active: seller.active,
});

export const toOffer = (row: Row): Offer => ({
  id: String(row.id),
  variantId: String(row.variant_id),
  sellerId: String(row.seller_id),
  condition: row.condition as Offer["condition"],
  region: canonicalRegion(str(row.region)),
  price: Number(row.price),
  oldPrice: (row.old_price as number | null) ?? null,
  inStock: (row.in_stock as boolean | null) ?? null,
  url: safeUrl(row.url),
  title: str(row.title),
  brand: str(row.brand),
  warrantyKind: str(row.warranty_kind) as Offer["warrantyKind"],
  warrantyMonths: (row.warranty_months as number | null) ?? null,
  replacementDays: (row.replacement_days as number | null) ?? null,
  warrantyNote: str(row.warranty_note),
  deliveryDhaka: (row.delivery_dhaka as number | null) ?? null,
  deliveryOutside: (row.delivery_outside as number | null) ?? null,
  deliverySource: str(row.delivery_source) as Offer["deliverySource"],
  deliveryCheckedAt: str(row.delivery_checked_at),
  warrantySource: str(row.warranty_source) as Offer["warrantySource"],
  warrantyCheckedAt: str(row.warranty_checked_at),
  source: row.source as Offer["source"],
  published: Boolean(row.published),
  checkedAt: String(row.checked_at),
});

export const toPromo = (row: Row): Promo => ({
  id: String(row.id),
  sellerId: String(row.seller_id),
  kind: String(row.kind),
  text: String(row.text),
  scope: str(row.scope),
  endsOn: str(row.ends_on),
  active: Boolean(row.active),
});

export const toPricePoint = (row: Row): PricePoint => ({
  offerId: String(row.offer_id),
  price: Number(row.price),
  seenAt: String(row.seen_at),
});

export const toReviewItem = (row: Row): ReviewItem => ({
  id: String(row.id),
  kind: row.kind as ReviewItem["kind"],
  payload: row.payload as Record<string, string>,
  createdAt: String(row.created_at),
  status: row.status as ReviewItem["status"],
  resolvedAt: str(row.resolved_at),
  appliedAt: str(row.applied_at),
});

export const toJob = (row: Row): Job => ({
  id: String(row.id),
  name: String(row.name),
  runner: String(row.runner),
  schedule: String(row.schedule),
  enabled: Boolean(row.enabled),
  runRequestedAt: str(row.run_requested_at),
  lastRunAt: str(row.last_run_at),
  lastStatus: str(row.last_status),
  lastMessage: str(row.last_message),
});

export const toJobRun = (row: Row): JobRun => ({
  id: Number(row.id),
  jobId: String(row.job_id),
  status: String(row.status),
  message: str(row.message),
  startedAt: String(row.started_at),
});

export const toAudit = (row: Row): AuditEntry => ({
  id: Number(row.id),
  action: String(row.action),
  detail: (row.detail as Record<string, unknown> | null) ?? null,
  createdAt: String(row.created_at),
});
