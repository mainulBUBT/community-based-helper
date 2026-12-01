import { all, db, must } from "../lib/db";
import type { CatalogProduct, CatalogVariant } from "../lib/match";

export interface CatalogEntry extends CatalogProduct {
  pending: boolean;
  requestedAt: string;
  variants: (CatalogVariant & { officialPrice: number | null })[];
}

interface Row {
  id: string;
  name: string;
  brand: string;
  category: string | null;
  commodity: boolean | null;
  discover_requested_at: string;
  discovered_at: string | null;
  variants: { id: string; label: string; sku: string | null; position: number; official_price: number | null }[];
}

export async function loadCatalog(): Promise<CatalogEntry[]> {
  const rows = await all<Row>((from, to) =>
    db().from("products").select("id, name, brand, category, commodity, discover_requested_at, discovered_at, variants(id, label, sku, position, official_price)").order("id").range(from, to),
  );
  return rows.map((p) => ({
    id: p.id,
    name: p.name,
    brand: p.brand,
    category: p.category,
    commodity: p.commodity ?? false,
    pending: !p.discovered_at || p.discovered_at < p.discover_requested_at,
    requestedAt: p.discover_requested_at,
    variants: [...p.variants].sort((a, b) => a.position - b.position).map(({ id, label, sku, official_price }) => ({ id, label, sku, officialPrice: official_price })),
  }));
}

// দোকানের শেষ খোঁজা (`sellers.discovered_at`) এর পরে চাওয়া পণ্য; কখনো না খুঁজে থাকলে সব
export const requestedAfter = (product: CatalogEntry, at: string | null) => !at || Date.parse(product.requestedAt) > Date.parse(at);

// run শুরুর সময় বসে, তাই run চলাকালীন যোগ হওয়া ভার্সন পরের বারও খোঁজা হয়
export async function markDiscovered(productIds: string[], startedAt: string) {
  for (let i = 0; i < productIds.length; i += 200) {
    await must(db().from("products").update({ discovered_at: startedAt }).in("id", productIds.slice(i, i + 200)));
  }
}
