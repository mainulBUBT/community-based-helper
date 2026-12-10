import { SITE_URL } from "@/config/site";
import type { Condition, OfferView, Product, Seller, SellerDelivery } from "@/types/catalog";

const absolute = (path: string) => new URL(path, SITE_URL).href;

const validUntil = () => new Date(Date.now() + 14 * 86_400_000).toISOString().slice(0, 10);

// ব্যবহার হওয়া পণ্য ছাড়া বাকি সব নতুন; রিপ্লিকা-ও নতুন পণ্য হিসেবেই যায়
const conditionOf = (condition: Condition) => (condition === "used" ? "https://schema.org/UsedCondition" : "https://schema.org/NewCondition");

const day = (minValue: number, maxValue: number) => ({ "@type": "QuantitativeValue", minValue, maxValue, unitCode: "DAY" });

// দোকানের ডেলিভারি তথ্য (অ্যাডমিনে ভরা) থেকে Google এর merchant listing ঘর
function shippingOf(delivery: SellerDelivery | null | undefined) {
  if (!delivery) return [];
  const { dhaka, outside, minDays, maxDays } = delivery;
  const time =
    minDays != null || maxDays != null
      ? { deliveryTime: { "@type": "ShippingDeliveryTime", handlingTime: day(0, 1), transitTime: day(minDays ?? maxDays ?? 1, maxDays ?? minDays ?? 1) } }
      : {};
  const detail = (amount: number | null, region?: string) =>
    amount == null
      ? null
      : {
          "@type": "OfferShippingDetails",
          shippingRate: { "@type": "MonetaryAmount", value: amount, currency: "BDT" },
          shippingDestination: { "@type": "DefinedRegion", addressCountry: "BD", ...(region && { addressRegion: region }) },
          ...time,
        };
  // ঢাকা আর বাইরে একই চার্জ হলে এক ঘরই যথেষ্ট
  if (dhaka != null && dhaka === outside) return [detail(dhaka)].filter(Boolean);
  return [detail(dhaka, "Dhaka"), detail(outside)].filter(Boolean);
}

// ফেরতের সময় জানা থাকলে তবেই ঘরটা বসে
function returnOf(delivery: SellerDelivery | null | undefined) {
  if (delivery?.returnDays == null) return null;
  return {
    "@type": "MerchantReturnPolicy",
    applicableCountry: "BD",
    returnPolicyCategory: "https://schema.org/MerchantReturnFiniteReturnWindow",
    merchantReturnDays: delivery.returnDays,
  };
}

const offerOf = (o: OfferView, path: string, priceValidUntil: string) => {
  const shippingDetails = shippingOf(o.seller.delivery);
  const hasMerchantReturnPolicy = returnOf(o.seller.delivery);
  return {
    "@type": "Offer",
    price: o.price,
    priceCurrency: "BDT",
    availability: o.inStock === false ? "https://schema.org/OutOfStock" : "https://schema.org/InStock",
    itemCondition: conditionOf(o.condition),
    priceValidUntil,
    url: o.url || absolute(path),
    seller: { "@type": "Organization", name: o.seller.name },
    ...(shippingDetails.length && { shippingDetails }),
    ...(hasMerchantReturnPolicy && { hasMerchantReturnPolicy }),
  };
};

// স্পেক (প্রসেসর, র্যাম, ব্যাটারি) Google এর কাছে গঠনবদ্ধ থাকে, তাই "৮ জিবি র্যাম" ধরনের খোঁজায় মেলে
function specsOf(product: Product) {
  const items = (product.specs ?? []).flatMap((group) => group.items).filter((item) => item.value?.trim());
  if (!items.length) return [];
  return items.slice(0, 15).map((item) => ({ "@type": "PropertyValue", name: item.label, value: item.value.trim() }));
}

export function productData(product: Product, offers: OfferView[], path: string, description: string, alternateName: string | null = null) {
  const available = offers.filter((o) => o.inStock !== false);
  const shown = available.length ? available : offers;
  const prices = shown.map((o) => o.price);
  const priceValidUntil = validUntil();
  const specs = specsOf(product);
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: `${product.brand} ${product.name}`,
    description: description.slice(0, 5000),
    ...(alternateName && { alternateName }),
    ...{ brand: { "@type": "Brand", name: product.brand } },
    category: product.category,
    url: absolute(path),
    ...(product.images?.length && { image: product.images.slice(0, 4).map(absolute) }),
    ...(specs.length && { additionalProperty: specs }),
    ...(prices.length && {
      offers: {
        "@type": "AggregateOffer",
        priceCurrency: "BDT",
        lowPrice: Math.min(...prices),
        highPrice: Math.max(...prices),
        offerCount: offers.length,
        availability: available.length ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
        offers: shown.slice(0, 20).map((o) => offerOf(o, path, priceValidUntil)),
      },
    }),
  };
}

export function breadcrumbData(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({ "@type": "ListItem", position: i + 1, name: item.name, item: absolute(item.path) })),
  };
}

export function itemListData(products: Product[], prefix: string) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    itemListElement: products.map((p, i) => ({ "@type": "ListItem", position: i + 1, url: absolute(`${prefix}/product/${p.slug}/`), name: `${p.brand} ${p.name}` })),
  };
}

// হোমে: সাইটের নাম আর Google এর সাইট-সার্চ বক্সের জন্য খোঁজার ঠিকানা; অন্য ভাষার নাম আর সোশ্যাল পাতা দিয়ে ব্র্যান্ড চেনানো
export function websiteData(name: string, prefix: string, brand: { alternateName: string; sameAs: (string | null)[] }) {
  const sameAs = brand.sameAs.filter((link): link is string => Boolean(link));
  return [
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name,
      url: absolute(`${prefix}/`),
      potentialAction: { "@type": "SearchAction", target: `${absolute(`${prefix}/search/`)}?q={search_term_string}`, "query-input": "required name=search_term_string" },
    },
    {
      "@context": "https://schema.org",
      "@type": "Organization",
      name,
      ...(brand.alternateName && { alternateName: brand.alternateName }),
      url: absolute("/"),
      logo: absolute("/icons/icon-512.png"),
      ...(sameAs.length && { sameAs }),
    },
  ];
}

export function faqData(items: { q: string; a: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map(({ q, a }) => ({
      "@type": "Question",
      name: q,
      acceptedAnswer: { "@type": "Answer", text: a },
    })),
  };
}

export function sellerData(seller: Seller, path: string) {
  return {
    "@context": "https://schema.org",
    "@type": "Store",
    name: seller.name,
    url: absolute(path),
    ...(seller.logo && { image: absolute(seller.logo) }),
    ...(seller.website && { sameAs: seller.website }),
    ...(seller.phone && { telephone: seller.phone }),
    ...(seller.area && { address: { "@type": "PostalAddress", addressLocality: seller.area, addressCountry: "BD" } }),
  };
}
