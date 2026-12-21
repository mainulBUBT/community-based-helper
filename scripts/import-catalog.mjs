// Builds the demo catalog and the Supabase seed from the collected price files.
// Input:  data/catalog/*.json (one file per research batch) and data/catalog/specs.json (Star Tech spec tables)
// Output: src/data/catalog.generated.ts and supabase/seed.sql
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { CONDITIONS } from "../src/types/catalog.ts";
import { offerBrand, sameProduct } from "../src/utils/catalog.ts";
import { canonicalRegion } from "../src/utils/region.ts";

const DIR = "data/catalog";
const AXES = ["chip", "ram", "storage", "size", "connectivity", "edition", "color", "gpu", "cpu", "resolution", "battery", "capacity", "wattage"];
const DEFAULT_CATEGORY = { mobile: "mobile", watch: "watch", skincare: "skincare", powerbank: "powerbank", sneakers: "sneakers", monitor: "monitor", charger: "charger", fan: "fan", "water-purifier": "water-purifier", "electric-kettle": "electric-kettle", router: "router", makeup: "makeup", honey: "honey", dates: "dates", baby: "baby-care", "date-jaggery": "date-jaggery", trimmer: "trimmer", "oil-ghee": "oil-ghee", "washing-machine": "washing-machine" };

const slugify = (text) =>
  text
    .toLowerCase()
    .replace(/["'″]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
const hostOf = (url) => new URL(url).hostname.replace(/^www\./, "");
const httpUrl = (url) => (typeof url === "string" && /^https?:\/\//i.test(url) ? url : null);
const pgArray = (items) => `{${items.map((x) => `"${String(x).replace(/["\\]/g, "\\$&")}"`).join(",")}}`;
const sql = (value) => (value === null || value === undefined ? "null" : typeof value === "number" || typeof value === "boolean" ? String(value) : `'${String(value).replace(/'/g, "''")}'`);

const WARRANTY_KINDS = ["brand", "service", "shop", "no_warranty", "unknown"];

const files = readdirSync(DIR).filter((f) => f.endsWith(".json") && f !== "specs.json");
const specsCache = (() => {
  try {
    return JSON.parse(readFileSync(join(DIR, "specs.json"), "utf8"));
  } catch {
    return {};
  }
})();

const sellers = new Map();
const products = [];
const offers = [];

for (const file of files) {
  const batch = JSON.parse(readFileSync(join(DIR, file), "utf8"));
  for (const site of batch.sites ?? []) {
    const website = httpUrl(site.website);
    if (!website) continue;
    const host = hostOf(website);
    if (!sellers.has(host)) sellers.set(host, {
      name: site.name,
      website: website.endsWith("/") ? website : `${website}/`,
      note: site.note ?? null,
      verified: site.verified ?? true,
    });
  }
  for (const item of batch.products ?? []) {
    const category = item.category ?? DEFAULT_CATEGORY[batch.category];
    if (!category) throw new Error(`${file}: ${item.name} has no category`);
    // slug ব্র্যান্ড+নাম থেকে বানানো হয়; commodity পণ্যে ব্র্যান্ড ঘরে জাত রাখা থাকে, তাই স্লাগ চাইলে নিজে দেওয়া যায়
    const slug = item.slug ?? slugify(`${item.brand} ${item.name}`);
    if (products.some((p) => p.slug === slug)) continue;
    const variants = item.variants.map((v, i) => ({
      id: `${slug}~v${i + 1}`,
      label: v.label,
      attributes: Object.fromEntries(Object.entries(v.attributes ?? {}).filter(([k, value]) => AXES.includes(k) && value)),
      officialPrice: Number.isInteger(v.officialPrice) ? v.officialPrice : null,
    }));
    // খাবার জাতীয় পণ্যে specs সরাসরি JSON-এ লেখা হয়; গ্যাজেটে specsSource দিয়ে Star Tech-এর টেবিল
    const specs = (Array.isArray(item.specs) && item.specs.length ? item.specs : null) ?? (item.specsSource ? specsCache[item.specsSource] ?? [] : []);
    const kept = [];
    for (const offer of item.offers ?? []) {
      const url = httpUrl(offer.url);
      const variant = variants.find((v) => v.label === offer.variant) ?? (variants.length === 1 ? variants[0] : null);
      if (!url || !variant || !Number.isInteger(offer.price) || offer.price <= 0) continue;
      const host = hostOf(url);
      if (!sellers.has(host)) sellers.set(host, { name: offer.site, website: `https://${new URL(url).hostname}/`, note: null, verified: true });
      const condition = CONDITIONS.includes(offer.condition) ? offer.condition : "official";
      const key = `${variant.id}|${host}|${condition}`;
      const existing = kept.find((o) => o.key === key);
      if (existing && existing.price <= offer.price) continue;
      if (existing) kept.splice(kept.indexOf(existing), 1);
      kept.push({
        key,
        variantId: variant.id,
        host,
        condition,
        region: canonicalRegion(offer.region),
        price: offer.price,
        oldPrice: Number.isInteger(offer.oldPrice) && offer.oldPrice > offer.price ? offer.oldPrice : null,
        inStock: typeof offer.inStock === "boolean" ? offer.inStock : null,
        url,
        title: typeof offer.title === "string" ? offer.title : null,
        // টাইটেলে ব্র্যান্ড লেখা থাকলে চেনা যায় (Danish, Pran, Vitacare...); ডেটা ফাইলে দেওয়া থাকলে সেটাই থাকে
        brand: typeof offer.brand === "string" && offer.brand ? offer.brand : offerBrand(typeof offer.title === "string" ? offer.title : "") || null,
        checkedAt: offer.checkedAt ?? new Date().toISOString().slice(0, 10),
        warranty: offer.warranty && WARRANTY_KINDS.includes(offer.warranty.kind)
          ? {
              kind: offer.warranty.kind,
              months: Number.isInteger(offer.warranty.months) && offer.warranty.months > 0 ? offer.warranty.months : null,
              replacementDays: Number.isInteger(offer.warranty.replacementDays) && offer.warranty.replacementDays > 0 ? offer.warranty.replacementDays : null,
              note: typeof offer.warranty.note === "string" && offer.warranty.note ? offer.warranty.note : null,
            }
          : null,
      });
    }
    offers.push(...kept);
    const shops = new Set(kept.map((o) => o.host)).size;
    products.push({
      id: slug,
      slug,
      name: item.name,
      brand: item.brand,
      category,
      releaseYear: Number.isInteger(item.releaseYear) ? item.releaseYear : null,
      popularity: Math.min(100, 50 + shops * 8 + (item.popular ? 10 : 0)),
      commodity: item.commodity === true,
      tags: item.tags ?? [],
      variants,
      images: (item.images ?? []).map(httpUrl).filter(Boolean).slice(0, 5),
      colors: item.colors ?? [],
      regions: [...new Set(kept.map((o) => o.region).filter(Boolean))],
      specs,
      specsSource: httpUrl(item.specsSource),
    });
  }
}

// ভার্সনের id তালিকার ক্রম থেকে (~v1, ~v2), আর DB/seed সেই id ধরে রাখে। তালিকার মাঝে নতুন ভার্সন ঢোকালে id সরে যায়,
// seed তখন এক সাইজের দাম অন্য সাইজে বসায় আর একই লেবেলের দ্বিতীয় ভার্সন বানায়। নতুন ভার্সন সবসময় তালিকার শেষে।
const previousLabels = (() => {
  try {
    const old = readFileSync("src/data/catalog.generated.ts", "utf8");
    return new Map([...old.matchAll(/"id": "([^"]+~v\d+)",\s*"label": "([^"]*)"/g)].map((m) => [m[1], m[2]]));
  } catch {
    return new Map();
  }
})();
const shifted = products.flatMap((p) =>
  p.variants.flatMap((v) => {
    const before = previousLabels.get(v.id);
    return before !== undefined && before !== v.label && p.variants.some((other) => other.label === before) ? [`${v.id}: "${before}" → "${v.label}"`] : [];
  }),
);
if (shifted.length && process.env.CATALOG_ALLOW_REORDER !== "1") {
  throw new Error(`ভার্সনের ক্রম বদলেছে, DB-র id ভুল সাইজে চলে যাবে। নতুন ভার্সন তালিকার শেষে যোগ করুন:\n${shifted.join("\n")}`);
}

const sellerList = [...sellers.entries()].map(([host, s]) => ({ id: host, ...s }));
const usedHosts = new Set(offers.map((o) => o.host));
const activeSellers = sellerList.filter((s) => usedHosts.has(s.id) || s.verified === false);

const ts = `// Generated by scripts/import-catalog.mjs from data/catalog/*.json. Do not edit by hand.
import type { Offer, Product, Seller } from "@/types/catalog";

export const catalogSellers: Seller[] = ${JSON.stringify(
  activeSellers.map((s) => ({ id: s.id, name: s.name, kind: "website", website: s.website, phone: null, whatsapp: null, facebook: null, area: null, verified: s.verified, active: true })),
  null,
  1,
)};

export const catalogProducts: Product[] = ${JSON.stringify(products, null, 1)};

// এত বড় object literal-এ TypeScript হাল ছেড়ে দেয় (TS2590), তাই দামগুলো JSON স্ট্রিং থেকে
export const catalogOffers: Offer[] = JSON.parse(${JSON.stringify(JSON.stringify(
  offers.map((o, i) => ({
    id: `o${i + 1}`,
    variantId: o.variantId,
    sellerId: o.host,
    condition: o.condition,
    region: o.region,
    price: o.price,
    oldPrice: o.oldPrice,
    inStock: o.inStock,
    url: o.url,
    title: o.title ?? null,
    brand: o.brand ?? null,
    source: "site",
    published: true,
    checkedAt: new Date(`${o.checkedAt}T09:00:00+06:00`).toISOString(),
    ...(o.warranty
      ? {
          warrantyKind: o.warranty.kind,
          warrantyMonths: o.warranty.months,
          replacementDays: o.warranty.replacementDays,
          warrantyNote: o.warranty.note,
          warrantySource: "admin",
          warrantyCheckedAt: new Date(`${o.checkedAt}T09:00:00+06:00`).toISOString(),
        }
      : {}),
  })),
))});
`;
writeFileSync("src/data/catalog.generated.ts", ts);

const lines = [
  "-- Generated by scripts/import-catalog.mjs from data/catalog/*.json. Safe to run more than once.",
  "-- products.commodity আর offers.title কলামের জন্য আগে migration 20261201090000_commodity-products.sql চালাতে হবে।",
  "",
];
for (const s of activeSellers) {
  lines.push(
    `insert into sellers (name, kind, website, verified) select ${sql(s.name)}, 'website', ${sql(s.website)}, ${sql(s.verified)} where not exists (select 1 from sellers where website ilike ${sql(`%${s.id}%`)});`,
    `update sellers set verified = ${sql(s.verified)} where website ilike ${sql(`%${s.id}%`)};`,
  );
}
lines.push("");
for (const p of products) {
  const pid = `md5(${sql(`product:${p.slug}`)})::uuid`;
  lines.push(
    `insert into products (id, slug, name, brand, category, release_year, popularity, images, colors, regions, specs, specs_source, commodity, tags) values (${pid}, ${sql(p.slug)}, ${sql(p.name)}, ${sql(p.brand)}, ${sql(p.category)}, ${sql(p.releaseYear)}, ${p.popularity}, ${sql(pgArray(p.images))}, ${sql(pgArray(p.colors))}, ${sql(pgArray(p.regions))}, ${sql(JSON.stringify(p.specs))}::jsonb, ${sql(p.specsSource)}, ${p.commodity ? "true" : "false"}, ${sql(pgArray(p.tags))}) on conflict (slug) do update set specs = excluded.specs;`,
  );
  p.variants.forEach((v, position) => {
    lines.push(
      `insert into variants (id, product_id, label, attributes, official_price, position) values (md5(${sql(`variant:${v.id}`)})::uuid, ${pid}, ${sql(v.label)}, ${sql(JSON.stringify(v.attributes))}::jsonb, ${sql(v.officialPrice)}, ${position}) on conflict (id) do nothing;`,
    );
  });
}
lines.push("");
for (const o of offers) {
  lines.push(
    `insert into offers (variant_id, seller_id, condition, region, price, old_price, in_stock, url, title, brand, source, checked_at) select md5(${sql(`variant:${o.variantId}`)})::uuid, s.id, ${sql(o.condition)}, ${sql(o.region)}, ${o.price}, ${sql(o.oldPrice)}, ${sql(o.inStock)}, ${sql(o.url)}, ${sql(o.title)}, ${sql(o.brand)}, 'site', ${sql(`${o.checkedAt} 09:00+06`)} from sellers s where s.website ilike ${sql(`%${o.host}%`)} limit 1 on conflict (variant_id, seller_id, condition) do nothing;`,
  );
}
const warrantyOffers = offers.filter((o) => o.warranty);
if (warrantyOffers.length) {
  lines.push("", "-- যাচাই করা warranty: migration-এর মতোই admin source, যাতে worker আর seed আবার চালালেও ঘোষিত তথ্য অক্ষত থাকে");
  for (const o of warrantyOffers) {
    lines.push(
      `update offers set warranty_kind = ${sql(o.warranty.kind)}, warranty_months = ${sql(o.warranty.months)}, replacement_days = ${sql(o.warranty.replacementDays)}, warranty_note = ${sql(o.warranty.note)}, warranty_source = 'admin', warranty_checked_at = now() where variant_id = md5(${sql(`variant:${o.variantId}`)})::uuid and seller_id = (select id from sellers where website ilike ${sql(`%${o.host}%`)} limit 1) and condition = ${sql(o.condition)};`,
    );
  }
}
writeFileSync("supabase/seed.sql", `${lines.join("\n")}\n`);

console.log(`${products.length} products, ${products.reduce((n, p) => n + p.variants.length, 0)} variants, ${offers.length} offers, ${activeSellers.length} shops`);
for (const p of products) {
  const shops = new Set(offers.filter((o) => p.variants.some((v) => v.id === o.variantId)).map((o) => o.host)).size;
  if (shops < 3) console.log(`  fewer than 3 shops: ${p.brand} ${p.name} (${shops})`);
}
for (const [i, a] of products.entries()) {
  for (const b of products.slice(i + 1)) if (sameProduct(a, b)) console.log(`  SAME PRODUCT TWICE: ${a.brand} ${a.name} = ${b.brand} ${b.name}`);
}
