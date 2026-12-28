export interface CatalogVariant {
  id: string;
  label: string;
  sku?: string | null;
}

export interface CatalogProduct {
  id: string;
  name: string;
  brand: string;
  category?: string | null;
  // একই জাতের পণ্য ভিন্ন ব্র্যান্ডে বিক্রি হয় (খেজুরের গুড়, মধু) — ব্র্যান্ডের বদলে নামেই মেলানো হয়
  commodity?: boolean;
  variants: CatalogVariant[];
}

export type Match =
  | { kind: "sure"; product: CatalogProduct; variant: CatalogVariant }
  | { kind: "ambiguous"; product: CatalogProduct; variants: CatalogVariant[] };

// "Nord CE5" ≠ Nord 5, "Reno15 F" ≠ Reno15, "Redmi Note 15" ≠ Redmi 15, "Watch 6 Nano"/"Watch 6RN" ≠ Watch 6
const MODIFIERS = new Set(["pro", "max", "plus", "ultra", "mini", "lite", "fe", "fold", "flip", "edge", "air", "neo", "se", "prime", "power", "turbo", "4g", "5g", "ce", "f", "fs", "note", "nano", "rn"]);
// নেটওয়ার্ক-শব্দ নামে না থাকলেও চলে, যদি ওই নামের পরিবারের কারও নামেই ওই শব্দ না থাকে:
// "Redmi 15 4G" পাতা "Redmi 15" এ বসে; "Note 14 5G" পাতা "Note 14 4G" এ বসে না (পরিবারে দুটোই আছে)
const NETWORK = new Set(["4g", "5g"]);
// পণ্যের ধরন বোঝানো শব্দ: লিস্টিংয়ে থাকলে পণ্যটা এই ক্যাটাগরির হতে হবে ("Nord Buds 4" ইয়ারবাড, Nord 4 ফোন নয়)।
// "monitor", "speaker" নেই: ঘড়ির "Heart Rate Monitor", পিসির "with Monitor", ফোনের "Dual Speaker" এ সঠিক পণ্য বাদ পড়ত
const AUDIO = ["audio", "earbuds", "headphones"];
const KINDS = new Map<string, string[]>(
  Object.entries({
    buds: AUDIO,
    earbud: AUDIO,
    earbuds: AUDIO,
    earphone: AUDIO,
    earphones: AUDIO,
    headphone: AUDIO,
    headphones: AUDIO,
    headset: AUDIO,
    neckband: AUDIO,
    watch: ["watch"],
    smartwatch: ["watch"],
    tab: ["tablet"],
    tablet: ["tablet"],
    pad: ["tablet"],
    laptop: ["laptop"],
    notebook: ["laptop"],
    router: ["router"],
  }),
);
const ACCESSORIES = /\b(for|case|cover|protector|glass|film|charger|adapter|cable|strap|skin|holder|stand|pouch|sleeve|lens|tempered|magsafe|airtag|keyboard|mouse|pencil|dock|hub|shockproof|bumper|airbag|privacy|holster|wallet|refurbished|used|replacement|silicone|eartips)\b/;
const INCH = /(\d{1,2}(?:\.\d{1,2})?)\s*(?:["”]|''|-?\s*inch)/i;
const SPEED = /\b(\d{3,5})\s*mhz\b/i;
const CHIP = /\b(m\d|a1\d)(?:[\s-]+(pro|max|ultra))?\b/i;
export const SIZE = /^\d+(gb|tb|mm)$/;
const COLORS = new Set(["black", "white", "blue", "green", "red", "purple", "pink", "gold", "silver", "graphite", "sage", "tan", "orange", "yellow", "gray", "grey", "midnight", "starlight", "titanium", "cream", "lavender", "mint", "cyan"]);

export function tokens(text: string): string[] {
  const prepared = text
    .toLowerCase()
    .replace(/\bwi[\s-]?fi\b/g, "wifi")
    .replace(/\b(wifi|gps)\s*(?:\+|plus|and|&)\s*(?:cellular|cell|lte)\b/g, "$1 cellular")
    .replace(/(\d+)\s*(?:gb|tb)?\s*\+\s*(\d+)\s*(?:gb|tb)?/g, "$1gb $2gb")
    .replace(/\+/g, " plus ")
    .replace(/(\d+)\s*(?:gb)?\s*\/\s*(\d+)\s*(gb|tb)/g, "$1gb $2$3")
    .replace(/(\d+)\s*(gb|tb|mm)\b/g, " $1$2 ")
    .replace(/(\d+)\s*(?:gms?|grams?)\b/g, "$1g")
    .replace(/\bmoisturis/g, "moisturiz");
  return prepared
    .split(/[^a-z0-9]+/)
    .filter(Boolean)
    .flatMap((t) => (SIZE.test(t) ? [t] : t.split(/(?<=[a-z])(?=\d)|(?<=\d)(?=[a-z]{2,})/)));
}

export function inch(text: string): number | null {
  const size = INCH.exec(text)?.[1];
  return size ? Math.floor(Number(size)) : null;
}

// RAM-এর স্পিড: "16GB 6000MHz" ≠ 5600MHz
export function speed(text: string): number | null {
  const found = SPEED.exec(text)?.[1];
  return found ? Number(found) : null;
}

export function chip(text: string): string | null {
  const found = CHIP.exec(text);
  return found ? `${found[1]} ${found[2] ?? ""}`.trim().toLowerCase() : null;
}

const AMOUNT = /(\d+(?:\.\d+)?)\s*(kg|gms?|grams?|g|ltr|l|ml)\b/gi;

// ওজন আর পরিমাণ এক এককে: "1kg" = "1000g", "50 gm" = "50g"
function amounts(text: string): { g: number[]; ml: number[] } {
  const found = { g: [] as number[], ml: [] as number[] };
  for (const [, value, unit] of text.matchAll(AMOUNT)) {
    const lower = unit.toLowerCase();
    if (lower === "ml") found.ml.push(Number(value));
    else if (lower === "l" || lower === "ltr") found.ml.push(Number(value) * 1000);
    else found.g.push(Number(value) * (lower === "kg" ? 1000 : 1));
  }
  return found;
}

// একই পণ্য দেশভেদে একটু আলাদা লেখা হয় (118ml/125ml, 236ml/237ml, 473ml/500ml)
const AMOUNT_GAP = 0.06;
const near = (a: number, b: number) => Math.abs(a - b) <= Math.max(a, b) * AMOUNT_GAP;

// দুই দিকেই ওজন বা পরিমাণ লেখা থাকলে মিলতে হবে: "100gm" এর পাতা "50gm" ভার্সনে বসে না
function sameAmount(a: string, b: string): boolean {
  const [x, y] = [amounts(a), amounts(b)];
  return (["g", "ml"] as const).every((unit) => !x[unit].length || !y[unit].length || x[unit].some((value) => y[unit].some((other) => near(value, other))));
}

// শিরোনামে ওজন বা পরিমাণ লেখা, কিন্তু ভার্সনের সাথে মেলে না (Lotion 100ml ≠ 200ml); দোকান ভেদে ml আর g অদলবদল হয়, তাই এক করে দেখা
export function packConflict(title: string, label: string): boolean {
  const all = (text: string) => Object.values(amounts(text)).flat();
  const [listed, own] = [all(title), all(label)];
  return own.length > 0 && listed.length > 0 && !listed.some((value) => own.some((other) => near(value, other)));
}

// দুই দিকেই GB/TB/mm লেখা থাকলে অন্তত একটা মিলতে হবে: "8GB" পাতা "16GB" এর একমাত্র ভার্সনে বসে না
export function sizeConflict(title: string, label: string): boolean {
  const [listed, own] = [sizes(tokens(title)), sizes(tokens(label))];
  return own.length > 0 && listed.length > 0 && !listed.some((s) => own.includes(s));
}

export function sameSpec(a: string, b: string): boolean {
  return (
    sameAmount(a, b) &&
    [inch, chip, speed].every((read) => {
      const x = read(a);
      const y = read(b);
      return x === null || y === null || x === y;
    })
  );
}

// "A6" ভেঙে "a 6" হয় যাতে "Watch8" আর "Watch 8" মেলে; কিন্তু ভাঙা অংশ লিস্টিংয়ে পাশাপাশি থাকতে হবে, নইলে "A54 6/128" এ A6 মিলে যায়
function glued(name: string): string[][] {
  return name
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .map((word) => tokens(word))
    .filter((parts) => parts.length > 1);
}

const adjacent = (list: string[], parts: string[]) => list.some((_, i) => parts.every((part, j) => list[i + j] === part));

// "with free Buds", "+ Gift" এর পরের অংশ উপহারের, "for Apple Watch" এর পরেরটা কোন যন্ত্রের জন্য — পণ্যের ধরন বোঝায় না
const BUNDLE = /\b(?:with|free|gift|combo|bundle|for)\b|\+\s*free/i;
// এদের নামে "Laptop", "Watch" থাকে কোন যন্ত্রের জন্য সেটা বোঝাতে ("Anker 140W Laptop Charger", "Watch Charger"), ধরন নয়
const FOR_DEVICE = new Set(["charger", "fan", "powerbank"]);

// সিরিজ বা লাইনআপের পাতায় কয়েকটা মডেল একসাথে ("iPhone 17 Series Price"), কোনো একটা পণ্যের দাম নয়।
// "Series" এর পরে মডেল থাকলে সেটা একটা পণ্যেরই নাম ("Watch Series 11", "Watch Series SE")
export const MULTI_MODEL = /\b(?:series(?!\s*(?:\d|se\b))|lineup|line-up|all models)\b/i;

// part number (B7NY9PT, PPADM20S, SM-A576): চিহ্ন বাদে হুবহু থাকলে সেটাই প্রমাণ। ভুল করে "8GB/256GB",
// "Standard" বা "2026" বসালে হাজারো লিস্টিংয়ে মিলে অন্য পণ্য বাদ দিত, তাই অক্ষর আর সংখ্যা দুটোই লাগে, শুধু স্পেক হলে চলে না
const compact = (text: string) => text.toLowerCase().replace(/[^a-z0-9]/g, "");
const SPEC_ONLY = /^(?:\d+(?:gb|tb|mm|ml|g|kg|w|mah|hz|inch)?|[45]g|gb|tb|mm|ml|g|kg|w|mah|hz|inch)$/;

export function usableCode(sku?: string | null): string | null {
  const code = sku ? compact(sku) : "";
  if (code.length < 5 || !/[a-z]/.test(code) || !/\d/.test(code)) return null;
  return tokens(sku!).every((t) => SPEC_ONLY.test(t)) ? null : code;
}

// কোডটা কোনো শব্দের শুরু থেকে হতে হবে ("SM-A576" মেলে "SM-A576B" তে, কিন্তু "XA2692" এর ভেতরের "A2692" নয়)
export function hasCode(text: string, sku?: string | null): boolean {
  const code = usableCode(sku);
  if (!code) return false;
  const words = text.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
  return words.some((_, i) => words.slice(i).join("").startsWith(code));
}

// "G.Skill" এর "g" অন্য ব্র্যান্ডের প্রতিদ্বন্দ্বী-শব্দ হলে "Moto G85" এর মতো লিস্টিং বাদ পড়ত
const BRAND_STOP = new Set(["by", "and", "the", "&", "co", "g"]);

export function brandTokens(brand: string): string[] {
  return tokens(brand).filter((t) => !BRAND_STOP.has(t));
}

// যন্ত্রের নামের ঠিক পরের খালি সংখ্যা প্রজন্ম বা মডেল: "iPad mini 5" ≠ iPad mini (A17 Pro), "MatePad 12 X" ≠ MatePad 11.5"।
// নামে, ভার্সনে (8GB → 8) বা ইঞ্চিতে থাকা সংখ্যা, আর পরে একক (5000 mAh) থাকলে নয়
const GENERATIONAL = new Set(["mobile", "tablet", "laptop", "watch", "audio", "earbuds", "headphones"]);
const UNIT = /^(?:mah|hz|db|w|v|nits?|mp|cm|mm|inch|gb|tb)$/;

function otherModel(title: string, ordered: string[], required: string[], product: CatalogProduct): boolean {
  if (!GENERATIONAL.has(product.category ?? "")) return false;
  const at = Math.max(...required.map((t) => ordered.indexOf(t))) + 1;
  const bare = (t: string | undefined) => t !== undefined && /^\d{1,3}$/.test(t);
  const unknown = (n: string) => ![product.name, ...product.variants.map((v) => v.label)].flatMap(tokens).map((t) => t.replace(/(gb|tb|mm)$/, "")).includes(n);
  // নামের পরের সংখ্যা: জোড়া ইঞ্চি বা কোর-গণনা ("6 1 inch", "m5 10 core cpu", "m6 14 12 12", "14 15 16 24") — প্রজন্ম নয়
  for (let i = at; bare(ordered[i]); ) {
    if (!bare(ordered[i + 1])) {
      if (i > at) return false;
      const tail = ordered[i + 1] ?? "";
      if (UNIT.test(tail) || /^(core|c|cpu|gpu)$/.test(tail) || inch(title) === Number(ordered[i])) return false;
      return unknown(ordered[i]);
    }
    const tail = ordered[i + 2] ?? "";
    if (bare(tail)) {
      i += 2;
      continue;
    }
    if (!tail || UNIT.test(tail) || SIZE.test(tail)) return false;
    return unknown(ordered[i]);
  }
  return false;
}

// ইঞ্চি আর বন্ধনীর চিপ নামের অংশ হলেও দোকানের লিংকে প্রায়ই থাকে না, তাই এগুলো বাধ্যতামূলক নয়, শুধু অমিল হলে বাদ
// পণ্যের নাম থেকে প্রয়োজনীয় শব্দ আর জোড়া শব্দ একবারই বের হয়; প্রতিটা লিস্টিংয়ে আবার নয়
const nameKeys = new WeakMap<CatalogProduct, { required: string[]; glued: string[][] }>();

function nameKey(product: CatalogProduct) {
  let key = nameKeys.get(product);
  if (!key) {
    const name = product.name.replace(INCH, " ").replace(/\([^)]*\)/g, " ");
    key = { required: tokens(name), glued: glued(name) };
    nameKeys.set(product, key);
  }
  return key;
}

// একই জাতের গুড়/মধু দোকানভেদে নাম আলাদা লেখা হয়: "কালোজিরা ফুলের মধু" = black seed honey = blackseed = black cumin
// প্রতিটি ধরন = একটা বিকল্প শব্দের তালিকা; পণ্যের নামে যেটা থাকে আর লিস্টিংয়ে যেটা থাকে — দুই জায়গাতেই যেকোনোটা মিললেই চলে
const VARIETIES: string[][][] = [
  [["black", "seed"], ["blackseed"], ["kalojira"], ["cumin"], ["kaljeera"]],
  [["litchi"], ["lychee"], ["lichi"], ["licu"], ["lichu"]],
  [["sundarban"], ["sundarbans"], ["sundarbon"], ["sundrbner"], ["sundorboner"]],
  [["mustard"], ["sorisa"], ["sarisha"], ["srisha"], ["sorisha"]],
  [["mixed", "flower"], ["blended", "floral"], ["multifloral"], ["multi", "flower"], ["misro"], ["misr"]],
  [["patali"], ["patoly"], ["pataly"]],
  [["jhola"], ["jola"]],
  [["nolen"], ["semi", "liquid"], ["semiliquid"]],
  [["danadar"], ["danar"], ["granular"]],
  [["powder"]],
  [["cubes"], ["cube"]],
];

// পণ্যের নামে থাকা এই শব্দগুলো দোকানের লিস্টিংয়ে না থাকলেও চলে (ফুল, ন্যাচারাল আর প্যাকেজের বর্ণনা)
const SOFT_WORDS = new Set(["flower", "floral", "natural", "nature", "pure", "premium", "organic", "wild", "forest", "blossom", "raw", "desi", "gold"]);

// লিস্টিংয়ে এই শব্দগুলো থাকলে সেটা আলাদা পণ্য — পণ্যের নামে না থাকলে মিলবে না (গুড়ের বার, পাউডার, আখের গুড়, মহিষের ঘি)
const EXCLUSIVE_WORDS = new Set(["bar", "powder", "cube", "cubes", "semi", "liquid", "sugarcane", "akher", "akhi", "taler", "spread", "buffalo"]);

// একই জিনিস বাজারভেদে ভিন্ন নামে লেখা হয় (গুড়/মধু)
const WORD_ALIASES: Record<string, string[]> = {
  gur: ["gur", "gura", "jaggery"],
  gura: ["gur", "gura", "jaggery"],
  jaggery: ["gur", "gura", "jaggery"],
  honey: ["honey", "modhu", "madhu", "mdhu"],
  modhu: ["honey", "modhu", "madhu", "mdhu"],
  madhu: ["honey", "modhu", "madhu", "mdhu"],
  mdhu: ["honey", "modhu", "madhu", "mdhu"],
};

function varietyOf(nameTokens: string[]) {
  for (const phrases of VARIETIES) {
    const hit = phrases.find((phrase) => phrase.every((t) => nameTokens.includes(t)));
    if (hit) return { phrases, words: new Set(hit) };
  }
  return null;
}

function commodityFits(title: string, ordered: string[], product: CatalogProduct, required: string[]): boolean {
  const listing = new Set(ordered);
  if (!required.length) {
    // নামে ল্যাটিন শব্দ নেই (শুধু বাংলা) — ব্র্যান্ডই পাতা চিহ্নিত করে, নাহলে যে কোনো লিস্টিং মিলে যাবে
    return brandTokens(product.brand).some((t) => listing.has(t));
  }
  // নতুন নামে জাত থাকে না ("Gur (খেজুরের পাটালি গুড়)") — জাত ব্র্যান্ডের ঘরে (পাটালি), তাই দুই জায়গা মিলিয়ে খোঁজা হয়
  const variety = varietyOf([...brandTokens(product.brand), ...required]);
  // ধরনের নামের বিকল্পগুলো মিললেই ওই লিস্টিং আলাদা পণ্য নয় (নলেন গুড় = semi liquid)
  const allowed = new Set(required);
  if (variety) for (const phrase of variety.phrases) for (const word of phrase) allowed.add(word);
  if ([...listing].some((t) => EXCLUSIVE_WORDS.has(t) && !allowed.has(t))) return false;
  if (!variety) return required.every((t) => listing.has(t)) && sameSpec(title, product.name);
  // ধরনের শব্দ লিস্টিংয়ে থাকতে হবে (একটা বিকল্প)
  if (!variety.phrases.some((phrase) => phrase.every((t) => listing.has(t)))) return false;
  // বাকি নামের শব্দ মিলতে হবে; তবে "ফুল" আর সমানার্থ শব্দ (গুড়/জাগেরি, মধু/মোধু) এক হলেই চলে
  for (const word of required) {
    if (variety.words.has(word) || SOFT_WORDS.has(word)) continue;
    if (listing.has(word) || (WORD_ALIASES[word] ?? []).some((alias) => listing.has(alias))) continue;
    return false;
  }
  return sameSpec(title, product.name);
}

function productFits(title: string, ordered: string[], product: CatalogProduct, rivals: Set<string>, networks: Map<string, Set<string>>): boolean {
  const listing = new Set(ordered);
  const { required, glued: gluedParts } = nameKey(product);
  // কমোডিটি পণ্যে প্রতিটা দোকান নিজের ব্র্যান্ডে বিক্রি করে, তাই ব্র্যান্ডের শর্ত খাটে না — ধরন আর সাইজ মিললেই হয়
  if (product.commodity) return commodityFits(title, ordered, product, required);
  if (!required.every((t) => listing.has(t))) return false;
  if (!gluedParts.every((parts) => adjacent(ordered, parts))) return false;
  const own = brandTokens(product.brand);
  const hasBrand = own.length > 0 && own.some((t) => listing.has(t));
  // ব্র্যান্ডহীন লিস্টিংয়ে নামের শুরুর দুই শব্দ একই ক্রমে থাকতে হয়: "smart watch" শেষে থাকা "kfi w6 lite" Redmi Watch 6 Lite এ বসত
  if (!hasBrand && required.length >= 2 && ordered.indexOf(required[1]) < ordered.indexOf(required[0])) return false;
  if (otherModel(title, ordered, required, product)) return false;
  // লিস্টিংয়ে অন্য ব্র্যান্ডের নাম থাকলে পাতাটা ওঁদেরই — "Realme Buds 2" এই "Buds 2" নয়
  if (!hasBrand && own.length > 0 && [...listing].some((t) => rivals.has(t))) return false;
  // ছোট নাম ("Buds 2") কটন-বাডস পর্যন্ত মিলে ফেলে — ব্র্যান্ডের নাম পাতায় থাকতেই হবে
  if (own.length > 0 && required.length <= 2 && !hasBrand) return false;
  // খাবার-প্রসাধনীতে নামের প্রথম শব্দ সাধারণত ব্র্যান্ড; ক্যাটালগের নামে না থাকলে অন্য ব্র্যান্ডের একই ধরনের পণ্য ("Lavino Neem Face Wash" ≠ Himalaya)
  if (!hasBrand && own.length > 0 && NON_GADGET_CATEGORIES.has(product.category ?? "") && !tokens(product.name).includes(ordered[0]) && !ordered.join("").includes(tokens(product.brand).join(""))) return false;
  const labels = new Set([product.name, product.brand, ...product.variants.map((v) => v.label)].flatMap(tokens));
  const family = networks.get(nameKey(product).required.filter((t) => !NETWORK.has(t)).join("|"));
  if ([...listing].some((t) => MODIFIERS.has(t) && !labels.has(t) && (!NETWORK.has(t) || family?.has(t)))) return false;
  // RAM-এ RGB আর সাধারণ মডেল আলাদা পণ্য, দামও আলাদা ("Fury Beast RGB" ≠ Fury Beast)
  if (product.category === "ram" && listing.has("rgb") !== labels.has("rgb")) return false;
  const head = FOR_DEVICE.has(product.category ?? "") ? [] : tokens(title.split(BUNDLE)[0]);
  if (head.some((t) => KINDS.has(t) && !labels.has(t) && !KINDS.get(t)!.includes(product.category ?? ""))) return false;
  if (MULTI_MODEL.test(title) && !MULTI_MODEL.test(product.name)) return false;
  return sameSpec(title, product.name);
}

// চার্জার-ফ্যান এখন নিজেরাই ক্যাটাগরি — ওদের লিস্টিং accessory-ফাঁদ নয়
const GADGET_CATEGORIES = new Set(["charger", "fan"]);
// এদের লিস্টিংয়ে "for", "skin", "used" সাধারণ শব্দ ("for Oily Skin"); ফোন-কেস ফাঁদ এখানে খাটে না
const NON_GADGET_CATEGORIES = new Set(["skincare", "makeup", "baby-care", "diapers", "honey", "dates", "date-jaggery", "oil-ghee"]);

// লিস্টিংয়ে কোনো ভার্সনের part number থাকলে শুধু সেই পণ্য; অন্য পণ্যের নাম মিললেও নয়
// প্রতি ব্র্যান্ডের "প্রতিদ্বন্দ্বী ব্র্যান্ডের শব্দ" ক্যাটালগ পিছু একবার; আগে প্রতি লিস্টিংয়ে প্রতি পণ্যে নতুন করে বানানো হতো
// প্রতিদ্বন্দ্বীর শব্দ নামের আসল অংশ হতে হবে: "Shefa'a" ভেঙে আসা "a" বা "Huawei Nova 15 Max"-এর "15" ব্র্যান্ড-ছাড়া "galaxy a15 5g" লিস্টিং বাদ করত
const RIVAL_WORD = /^(?=.*[a-z])[a-z0-9]{2,}$/;

const rivalCache = new WeakMap<object, { size: number; own: Map<string, string[]>; rivals: Map<string, Set<string>>; networks: Map<string, Set<string>> }>();

function rivalsOf<T extends CatalogProduct>(catalog: T[]) {
  let cached = rivalCache.get(catalog);
  if (!cached || cached.size !== catalog.length) {
    // কমোডিটি পণ্যের "ব্র্যান্ড" আসলে জাত (পাটালি, কালোজিরা) — প্রতিদ্বন্দ্বী ব্র্যান্ড নয়, তাই বাদ
    const own = new Map(
      catalog
        .filter((p) => !p.commodity)
        .map((p) => [p.brand, brandTokens(p.brand)] as const),
    );
    const all = [...own.values()].flat();
    const rivals = new Map([...own].map(([brand, tokensOfBrand]) => [brand, new Set(all.filter((t) => !tokensOfBrand.includes(t) && RIVAL_WORD.test(t)))]));
    const networks = new Map<string, Set<string>>();
    for (const p of catalog) {
      const key = nameKey(p).required.filter((t) => !NETWORK.has(t)).join("|");
      if (!key) continue;
      const nets = networks.get(key) ?? new Set<string>();
      for (const t of tokens(p.name)) if (NETWORK.has(t)) nets.add(t);
      networks.set(key, nets);
    }
    cached = { size: catalog.length, own, rivals, networks };
    rivalCache.set(catalog, cached);
  }
  return cached;
}

// কমোডিটি পণ্যের জাত (ব্র্যান্ডের ঘরে) লিস্টিংয়ের কোনো বিকল্প শব্দে মিললে ১ — tie-break-এ ব্যবহার হয়
function varietyOverlap(product: CatalogProduct, listing: Set<string>) {
  if (!product.commodity) return 0;
  const variety = varietyOf([...brandTokens(product.brand), ...tokens(product.name)]);
  return variety && variety.phrases.some((phrase) => phrase.every((t) => listing.has(t))) ? 1 : 0;
}

export function findProducts<T extends CatalogProduct>(title: string, catalog: T[]): T[] {
  const accessory = isAccessory(title);
  const listing = tokens(title);
  const listingSet = new Set(listing);
  const { rivals, networks } = rivalsOf(catalog);
  const fit = catalog.filter((p) => {
    if (accessory && !GADGET_CATEGORIES.has(p.category ?? "") && !NON_GADGET_CATEGORIES.has(p.category ?? "")) return false;
    return productFits(title, listing, p, rivals.get(p.brand) ?? new Set(), networks);
  });
  const coded = catalog.filter((p) => p.variants.some((v) => hasCode(title, v.sku)));
  if (coded.length) return fit.filter((p) => coded.includes(p));
  // কমোডিটির নাম সাধারণ ("Honey (কালোজিরা ফুলের মধু)") — ব্র্যান্ডেই জাত আছে, তাই মিল দেখতে ব্র্যান্ড শব্দও নামের সাথে ধরা হয়
  const keyTokens = (p: T) => {
    if (!p.commodity) return tokens(p.name);
    const extra = varietyOf([...brandTokens(p.brand), ...tokens(p.name)])?.phrases[0] ?? [];
    const soft = [...listingSet].filter((t) => SOFT_WORDS.has(t));
    return [...new Set([...tokens(`${p.brand} ${p.name}`), ...extra, ...soft])];
  };
  const best = Math.max(...fit.map((p) => keyTokens(p).length));
  const picked = fit.filter((p) => keyTokens(p).length === best);
  // সমান দৈর্ঘ্যে শিরোনামের সাথে বেশি শব্দ মেলা পণ্যটা ("macbook air 15 m5" এ 15", 13" নয় — নাম ভেঙে ইঞ্চি কাটা যায়)
  // কমোডিটির জাত বিকল্প শব্দেও লেখা হয় ("Dabur Honey Sundarbans" → সুন্দরবন) — জাত মিললে সেটাই বেশি নির্দিষ্ট
  const overlap = (p: T) => keyTokens(p).filter((t) => listingSet.has(t)).length + varietyOverlap(p, listingSet);
  const top = Math.max(...picked.map(overlap));
  return picked.filter((p) => overlap(p) === top);
}

function sizes(list: Iterable<string>) {
  return [...list].filter((t) => SIZE.test(t));
}

function colors(list: Iterable<string>) {
  return [...list].filter((t) => COLORS.has(t));
}

function variantFits(listing: Set<string>, variant: CatalogVariant): "yes" | "no" | "maybe" {
  const own = tokens(variant.label);
  const listingSizes = sizes(listing);
  const ownSizes = sizes(own);
  if (listingSizes.some((s) => s.endsWith("mm") && ownSizes.some((o) => o.endsWith("mm")) && !ownSizes.includes(s))) return "no";
  if (ownSizes.some((s) => !listing.has(s))) return listingSizes.length ? "no" : "maybe";
  const listingColors = colors(listing);
  const ownColors = colors(own);
  if (ownColors.some((c) => !listing.has(c))) return listingColors.length ? "no" : "maybe";
  return own.every((t) => listing.has(t)) ? "yes" : "maybe";
}

export function isAccessory(title: string): boolean {
  return ACCESSORIES.test(title.toLowerCase());
}

export function matchListing(title: string, catalog: CatalogProduct[]): Match | null {
  const products = findProducts(title, catalog);
  const product = products.length === 1 ? products[0] : null;
  if (!product || product.variants.length === 0) return null;
  const coded = product.variants.filter((v) => hasCode(title, v.sku));
  if (coded.length === 1) return { kind: "sure", product, variant: coded[0] };
  const listing = new Set(tokens(title));
  const fast = speed(title);
  const verdicts = product.variants.map((v) => {
    const own = speed(v.label);
    return { v, fit: fast !== null && own !== null && own !== fast ? ("no" as const) : variantFits(listing, v) };
  });
  // "128GB Wi-Fi" আর "128GB Wi-Fi + Cellular" দুটোই মিললে বেশি নির্দিষ্টটা
  const fits = verdicts.filter((x) => x.fit === "yes");
  const most = Math.max(...fits.map((x) => tokens(x.v.label).length));
  const yes = fits.filter((x) => tokens(x.v.label).length === most);
  const maybe = verdicts.filter((x) => x.fit === "maybe");
  if (yes.length === 1) return { kind: "sure", product, variant: yes[0].v };
  if (yes.length === 0 && maybe.length === 1 && product.variants.length === 1) return { kind: "sure", product, variant: maybe[0].v };
  const open = [...yes, ...maybe].map((x) => x.v);
  return open.length ? { kind: "ambiguous", product, variants: open } : null;
}
