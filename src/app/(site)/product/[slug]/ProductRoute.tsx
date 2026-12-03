import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/ui/JsonLd";
import { messages, pageMeta } from "@/lib/page-meta";
import type { Lang } from "@/lib/preferences";
import { BRAND_MIN_PRODUCTS, getProductDetail, getSiteSettings, listBrands, loadCatalog } from "@/services/catalog.server";
import type { ProductDetail } from "@/types/catalog";
import { banglaName } from "@/utils/bangla-name";
import { categoryName } from "@/utils/categories";
import { formatTaka, toBnDigits } from "@/utils/format";
import { breadcrumbData, productData } from "@/utils/structured-data";
import { brandSlug, categoryPath } from "@/utils/url";
import { ProductView } from "./ProductView";
import { banglaVariant } from "@/utils/catalog";

// bn আর en দুই রুট একই কাজ করে, শুধু ভাষা আলাদা
export async function productParams() {
  const { products } = await loadCatalog();
  return products.map((p) => ({ slug: p.slug }));
}

// বাংলা পেজে বাংলা উচ্চারণও থাকে, কারণ অনেকে "আইফোন ১৭ দাম" লিখে খোঁজেন
const bnName = (product: ProductDetail["product"], lang: Lang) => (lang === "bn" && !product.commodity ? banglaName(product.brand, product.name) : null);

// কমোডিটি পণ্যের নামে জাত নেই ("Gur (খেজুরের পাটালি গুড়)") — শিরোনামে ব্র্যান্ড মিলিয়ে পুরোটা (Patali Gur ...), খেজুরের মতোই
const fullName = (product: ProductDetail["product"]) => `${product.brand} ${product.name}`;

function describe({ product, offers }: ProductDetail, lang: Lang) {
  const { seo } = messages(lang);
  const name = fullName(product);
  const lowest = offers[0]?.price;
  const shops = new Set(offers.map((o) => o.sellerId)).size;
  const variants = product.variants.length > 1 ? product.variants.map((v) => v.label).join(", ") : "";
  return lowest ? seo.productFrom(name, formatTaka(lowest, lang), lang === "bn" ? toBnDigits(shops) : String(shops)) : seo.productNoPrice(name, variants);
}

export async function productMetadata(slug: string, lang: Lang): Promise<Metadata> {
  const detail = await getProductDetail(slug);
  if (!detail) return {};
  const { seo } = messages(lang);
  const { product } = detail;
  const name = fullName(product);
  // শিরোনামে ব্র্যান্ড একবারই: "Apple iPhone 17 Pro (আইফোন ১৭ প্রো)"
  const bnWords = bnName(product, lang)?.split(" ").slice(product.brand.split(/\s+/).length) ?? [];
  // "গ্যালাক্সি Z Flip8" এর মতো বেশিরভাগ ইংরেজি থাকলে বাংলা নাম বাদ
  const bnModel = bnWords.filter((w) => /[\u0980-\u09FF]/.test(w)).length * 2 > bnWords.length ? bnWords.join(" ") : null;
  // দিনে কয়েকবার rebuild হয়, তাই মাস নিজে থেকেই নতুন থাকে
  const month = new Date().toLocaleDateString(lang === "bn" ? "bn-BD" : "en-GB", { month: "long", year: "numeric" });
  const lowest = detail.offers[0]?.price;
  const [title, ...fallbacks] = seo.productTitles(name, product.name, bnModel, month, lowest ? formatTaka(lowest, lang) : null);
  return pageMeta({
    lang,
    path: `/product/${product.slug}/`,
    title,
    shortTitle: fallbacks,
    description: describe(detail, lang),
    image: product.images?.[0],
  });
}

export async function ProductPage({ slug, lang }: { slug: string; lang: Lang }) {
  const detail = await getProductDetail(slug);
  if (!detail) notFound();
  const [{ regionNotes }, brands] = await Promise.all([getSiteSettings(), listBrands()]);
  const { product, offers, category } = detail;
  const hasBrandPage = !product.commodity && (brands.find((b) => b.slug === brandSlug(product.brand))?.count ?? 0) >= BRAND_MIN_PRODUCTS;
  const about = (lang === "en" ? product.descriptionEn || product.description : product.description || product.descriptionEn) || describe(detail, lang);
  const prefix = lang === "en" ? "/en" : "";
  const path = `${prefix}/product/${product.slug}/`;
  const crumbs = [
    { name: messages(lang).nav.home, path: `${prefix}/` },
    ...(category ? [{ name: categoryName(category, lang), path: categoryPath(prefix, category.slug) }] : []),
    { name: fullName(product), path },
  ];
  return (
    <>
      {/* দাম না থাকলে Product ডেটা Google এর নিয়মে অসম্পূর্ণ, তখন শুধু breadcrumb */}
      <JsonLd data={offers.length ? [productData(product, offers, path, about, bnName(product, lang) ?? (product.commodity ? banglaVariant(product.name) : null)), breadcrumbData(crumbs)] : breadcrumbData(crumbs)} />
      <ProductView initial={detail} regionNotes={regionNotes} hasBrandPage={hasBrandPage} />
    </>
  );
}
