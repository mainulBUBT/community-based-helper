export type Category = string;
export type SellerKind = "website" | "shop" | "group";
export const CONDITIONS = ["official", "unofficial", "used", "replica_premium", "replica"] as const;
export type Condition = (typeof CONDITIONS)[number];
export type OfferSource = "site" | "seller" | "user" | "admin";
// দোকানের পণ্য-পাতায় ঘোষিত আসল warranty; না জানা হলে unknown — তখন অনুমান নয়, "ওয়ারেন্টি জেনে নিন"
export type WarrantyKind = "brand" | "service" | "shop" | "no_warranty" | "unknown";

export const AXES = ["chip", "ram", "storage", "size", "connectivity", "edition", "color", "gpu", "cpu", "resolution", "battery", "capacity", "wattage"] as const;
export type Axis = (typeof AXES)[number];
export type VariantAttributes = Partial<Record<Axis, string>>;

export interface CategoryInfo {
  slug: Category;
  name: string;
  nameEn: string;
  icon: string;
  axes: Axis[];
  parent?: Category | null;
  position: number;
  active: boolean;
  // false: ওয়ারেন্টি প্রযোজ্য নয় (স্কিনকেয়ার, জুতা), তাই অফিসিয়াল/আনঅফিসিয়াল ভাগ দেখানো হয় না
  warranty?: boolean;
  // এই ক্যাটাগরিতে দামের কোন কোন ধরন হয় (ক্রমে); না থাকলে ইলেকট্রনিক্সের official/unofficial/used
  conditions?: Condition[];
  // true: নকল বেশি হয় এমন পণ্য (মেকআপ, স্কিনকেয়ার) — পণ্যের পাতায় "কেনার আগে আসল কিনা যাচাই করুন"
  verifyNote?: boolean;
  // true: একই নামের পণ্য দোকানভেদে আলাদা মানের (খেজুর জাত ধরে তুলনা) — পণ্যের পাতায় সেই নোট
  qualityNote?: boolean;
  // false: হোমের টাইল আর শেলফে নয় (মেনু, নিজের পাতা আর sitemap এ থাকে); অ্যাডমিনের মৌসুমি ক্যাটাগরিতে বদলায়
  showOnHome?: boolean;
  // মৌসুমি/উৎসবের ক্যাটাগরি: অন্য ক্যাটাগরির পণ্যের slug হাতে বাছা; না থাকলে সাধারণ ক্যাটাগরি
  collection?: string[];
  // দোকানের delivery rule মেলানোর শ্রেণি (device/accessory); null হলে base চার্জ
  deliveryClass?: "device" | "accessory" | null;
}

export interface SpecItem {
  label: string;
  value: string;
}

export interface SpecGroup {
  group: string;
  items: SpecItem[];
}

export interface Variant {
  id: string;
  label: string;
  attributes: VariantAttributes;
  officialPrice: number | null;
  sku?: string | null;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  brand: string;
  category: Category;
  // ক্যাটাগরির শ্রেণি না মিললে এই পণ্যের নিজের শ্রেণি (device/accessory); না থাকলে ক্যাটাগরি
  deliveryClass?: "device" | "accessory" | null;
  releaseYear: number | null;
  popularity: number;
  variants: Variant[];
  images?: string[];
  colors?: string[];
  regions?: string[];
  tags?: string[];
  // true: একই জাতের পণ্য ভিন্ন ব্র্যান্ডে বিক্রি হয় (খেজুরের গুড়, মধু) — এক পাতা, অফারের শিরোনামে দোকানের ব্র্যান্ড
  commodity?: boolean;
  comparable?: boolean;
  description?: string | null;
  descriptionEn?: string | null;
  specs?: SpecGroup[];
  specsSource?: string | null;
  active?: boolean;
}

// দোকানের নীতি-লিংক/নোট — টাইপ-সহ dynamic; url থাকলে লিংক, text থাকলে নোট
export interface SellerDeliveryLink {
  type: string;
  label?: string | null;
  url?: string | null;
  text?: string | null;
}

// base চার্জের ওপর শর্তভিত্তিক ব্যতিক্রম (যেমন Vertech: accessory ৳60/130, device ৳220)
export interface SellerDeliveryRule {
  // ভবিষ্যতে আরও শর্ত যোগ হতে পারে (minAmount ইত্যাদি); অচেনা শর্তের rule উপেক্ষা করা হয়
  if?: { deliveryClass?: string };
  // দোকানের ভাষায় এই শ্রেণির নাম (যেমন "ডিভাইস পণ্য"); না থাকলে deliveryClass থেকে
  label?: string | null;
  dhaka?: number | null;
  outside?: number | null;
  // রেঞ্জ দিলে (Kry: gadget ঢাকা ৮০–১০০) উপরের মান; dhaka/outside হলো নিচের মান
  dhakaMax?: number | null;
  outsideMax?: number | null;
  // এই শ্রেণির জন্য আলাদা দিন; না থাকলে দোকানের সাধারণ দিন
  dhakaDays?: { min: number; max: number } | null;
  outsideDays?: { min: number; max: number } | null;
  free?: boolean;
}

export interface SellerDelivery {
  dhaka: number | null;
  outside: number | null;
  // দোকান রেঞ্জ দিলে উপরের মান (Mobile Buzz: ঢাকা ১০০–১১০); না থাকলে একটাই চার্জ
  dhakaMax?: number | null;
  outsideMax?: number | null;
  minDays: number | null;
  maxDays: number | null;
  // ঢাকা আর বাইরে আলাদা দিন; না থাকলে minDays/maxDays দুই জায়গায়
  dhakaDays?: { min: number; max: number } | null;
  outsideDays?: { min: number; max: number } | null;
  cod: boolean | null;
  returnDays: number | null;
  returnApprovalRequired?: boolean;
  // দোকান থেকে পিকআপ: চার্জ (০ = ফ্রি) | false = নেই | null = জানা নেই
  pickup?: number | false | null;
  rules?: SellerDeliveryRule[] | null;
  links?: SellerDeliveryLink[] | null;
}

export interface Seller {
  id: string;
  name: string;
  kind: SellerKind;
  website: string | null;
  phone: string | null;
  whatsapp: string | null;
  facebook: string | null;
  area: string | null;
  address?: string | null;
  // affiliate/রেফারেল কোড: শুধু কোড বা `ref=abc123`। খালি থাকলে লিংকে কিছু যোগ হয় না
  affiliateCode?: string | null;
  verified: boolean;
  active: boolean;
  // build এ public/sellers এ ফাইল থাকলে তার পথ; অ্যাডমিনের লাইভ ডেটায় থাকে না
  logo?: string | null;
  delivery?: SellerDelivery | null;
}

export interface Offer {
  id: string;
  variantId: string;
  sellerId: string;
  condition: Condition;
  region: string | null;
  price: number;
  oldPrice: number | null;
  inStock: boolean | null;
  url: string | null;
  // দোকানে পণ্যটির নিজের নাম (কমোডিটি পণ্যে ব্র্যান্ড এখানেই থাকে)
  title?: string | null;
  // কোন ব্র্যান্ডের প্যাকেট (কমোডিটি পণ্যের দোকান-তালিকায় লেবেল)
  brand?: string | null;
  // দোকানের পণ্য-পাতায় ঘোষিত warranty; না থাকলে condition থেকে fallback লেবেল
  warrantyKind?: WarrantyKind | null;
  warrantyMonths?: number | null;
  // "৭ দিনের রিপ্লেসমেন্ট" — দোকানের warranty-লাইন থেকে
  replacementDays?: number | null;
  // দোকানের মূল লেখাটাই (যেমন "1 Year Parts + 2 Years Service")
  warrantyNote?: string | null;
  // দোকান+পণ্যের জোড়ায় যাচাই করা ডেলিভারি চার্জ; null হলে দোকানের নীতি/rule
  deliveryDhaka?: number | null;
  deliveryOutside?: number | null;
  deliverySource?: "page" | "ai" | "admin" | null;
  deliveryCheckedAt?: string | null;
  warrantySource?: "page" | "ai" | "admin" | null;
  warrantyCheckedAt?: string | null;
  source: OfferSource;
  published: boolean;
  checkedAt: string;
}

export interface Promo {
  id: string;
  sellerId: string;
  kind: string;
  text: string;
  scope: string | null;
  endsOn: string | null;
  active: boolean;
}

export interface PricePoint {
  offerId: string;
  price: number;
  seenAt: string;
}

export interface OfferView extends Offer {
  seller: Seller;
  promos: Promo[];
}

export interface SellerPreview {
  id: string;
  name: string;
  website: string | null;
  logo?: string | null;
}

export interface ProductSummary {
  product: Product;
  lowest: number | null;
  size: string | null;
  condition: Condition | null;
  compareAt: number | null;
  inStock: boolean;
  sellerCount: number;
  sellers?: SellerPreview[];
  drop: number | null;
  recentDrop?: number | null;
}

export type ProductVisual = Pick<Product, "name" | "brand" | "category" | "images" | "commodity">;

export interface CardProduct {
  slug: string;
  name: string;
  brand: string;
  category: Category;
  commodity?: boolean;
  images?: string[];
}

export interface CardSummary {
  product: CardProduct;
  lowest: number | null;
  size: string | null;
  condition: Condition | null;
  compareAt: number | null;
  inStock: boolean;
  sellerCount: number;
  sellers?: SellerPreview[];
}

export interface Alternative {
  summary: ProductSummary;
  variantId: string;
  specLabel: string;
  sameSpec: boolean;
  price: number;
  saving: number;
  condition: Condition;
  stores: number;
}

export interface ProductDetail {
  product: Product;
  card: CardSummary;
  category: CategoryInfo | null;
  offers: OfferView[];
  history: PricePoint[];
  alternatives: Record<string, Alternative[]>;
  startVariant: string | null;
}
