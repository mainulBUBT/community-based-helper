// ২টার কম পণ্যের ব্র্যান্ড পাতলা পেজ হয়, তাই আলাদা /brand/ পেজ আর sitemap-এ থাকে না
export const BRAND_MIN_PRODUCTS = 2;

// হোমের ব্র্যান্ড স্ট্রিপে অন্তত ৫টা (4>) পণ্য থাকা জনপ্রিয় ব্র্যান্ড দেখানো হয়
export const HOME_BRAND_MIN_PRODUCTS = 5;
export const HOME_BRAND_LIMIT = 34;

// গ্লোবাল ও বাংলাদেশের ইন্টারনেট জনপ্রিয়তা অনুযায়ী ব্র্যান্ড স্লাগের ক্রম।
// নতুন কোনো পরিচিত ব্র্যান্ড ৫+ পণ্যে পৌঁছালে নিজেই হোম স্ট্রিপে ঢুকবে।
export const POPULAR_BRANDS: readonly string[] = [
  "apple",
  "samsung",
  "xiaomi",
  "google",
  "nike",
  "adidas",
  "hp",
  "dell",
  "lenovo",
  "asus",
  "huawei",
  "sony",
  "lg",
  "oppo",
  "vivo",
  "oneplus",
  "realme",
  "motorola",
  "honor",
  "jbl",
  "anker",
  "tp-link",
  "maybelline",
  "cerave",
  "cetaphil",
  "cosrx",
  "skin1004",
  "oraimo",
  "tecno",
  "infinix",
  "parachute",
  "pureit",
  "himalaya",
  "meril",
  "nothing",
  "corsair",
  "viewsonic",
  "jordan",
  "vaseline",
  "neutrogena",
  "johnson-s",
  "baseus",
  "amazfit",
  "iqoo",
  "philips",
  "ugreen",
  "edifier",
  "the-ordinary",
  "beauty-of-joseon",
  "simple",
  "pond-s",
  "l-or-al-paris",
  "puma",
  "new-balance",
  "vans",
  "converse",
  "benq",
  "g-skill",
];

const RANK = new Map(POPULAR_BRANDS.map((slug, index) => [slug, index]));

export const brandRank = (slug: string) => RANK.get(slug) ?? Number.POSITIVE_INFINITY;
