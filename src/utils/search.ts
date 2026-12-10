import type { CategoryInfo, Product } from "@/types/catalog";

// বাংলায় লেখা ব্র্যান্ড/মডেল/ক্যাটাগরির শব্দ → ইংরেজি; একটা বাংলা শব্দ কয়েকটা ইংরেজি শব্দও হতে পারে ("পাওয়ার ব্যাংক")
const ALIASES: Record<string, string> = {
  আইফোন: "iphone",
  আইপ্যাড: "ipad",
  ম্যাকবুক: "macbook",
  ম্যাক: "mac",
  আইম্যাক: "imac",
  এয়ারপডস: "airpods",
  অ্যাপল: "apple",
  এপল: "apple",
  স্যামসাং: "samsung",
  সামসাং: "samsung",
  গ্যালাক্সি: "galaxy",
  শাওমি: "xiaomi",
  রেডমি: "redmi",
  পোকো: "poco",
  রিয়েলমি: "realme",
  অপো: "oppo",
  ভিভো: "vivo",
  ওয়ানপ্লাস: "oneplus",
  গুগল: "google",
  পিক্সেল: "pixel",
  হুয়াওয়ে: "huawei",
  অনার: "honor",
  টেকনো: "tecno",
  ইনফিনিক্স: "infinix",
  মটোরোলা: "motorola",
  মোটো: "moto",
  নোকিয়া: "nokia",
  নকিয়া: "nokia",
  লেনোভো: "lenovo",
  থিংকপ্যাড: "thinkpad",
  আইডিয়াপ্যাড: "ideapad",
  এইচপি: "hp",
  ডেল: "dell",
  আসুস: "asus",
  এসার: "acer",
  এমএসআই: "msi",
  সনি: "sony",
  এলজি: "lg",
  জেবিএল: "jbl",
  অ্যাঙ্কার: "anker",
  ওরাইমো: "oraimo",
  বেসিয়াস: "baseus",
  হাইলু: "haylou",
  কসপেট: "kospet",
  অ্যামাজফিট: "amazfit",
  নাইকি: "nike",
  অ্যাডিডাস: "adidas",
  জর্ডান: "jordan",
  পুমা: "puma",
  ওয়াচ: "watch",
  ঘড়ি: "watch",
  বাডস: "buds",
  নোট: "note",
  প্রো: "pro",
  ম্যাক্স: "max",
  প্লাস: "plus",
  আল্ট্রা: "ultra",
  এয়ার: "air",
  মিনি: "mini",
  লাইট: "lite",
  নিও: "neo",
  ল্যাপটপ: "laptop",
  ট্যাব: "tablet",
  ট্যাবলেট: "tablet",
  ডেস্কটপ: "desktop",
  মনিটর: "monitor",
  চার্জার: "charger",
  ফ্যান: "fan",
  রাউটার: "router",
  নেকব্যান্ড: "neckband",
  ইয়ারবাড: "earbuds",
  ইয়ারফোন: "earphone",
  হেডফোন: "headphone",
  পাওয়ারব্যাংক: "power bank",
  পাওয়ার: "power",
  ব্যাংক: "bank",
  স্মার্টওয়াচ: "smart watch",
  স্মার্ট: "smart",
  ফিল্টার: "filter",
  পানির: "water",
  ক্রিম: "cream",
  টোনার: "toner",
  লিপস্টিক: "lipstick",
  ফাউন্ডেশন: "foundation",
  মধু: "honey",
  খেজুর: "dates",
  খেজুরের: "dates",
  গুড়: "gur",
  পাটালি: "patali",
  ঝোলা: "jhola",
  modhu: "honey",
  madhu: "honey",
  khejur: "dates",
  ghi: "ghee",
  ঘি: "ghee",
  tel: "oil",
  sorisha: "mustard",
  sorisa: "mustard",
  sarisha: "mustard",
  সরিষা: "mustard",
  সরিষার: "mustard",
  narkel: "coconut",
  narikel: "coconut",
  নারকেল: "coconut",
  kalojira: "black seed",
  kalijira: "black seed",
  kalonji: "black seed",
  কালোজিরা: "black seed",
  কালিজিরা: "black seed",
  বেবি: "baby",
  বাচ্চার: "baby",
  ডায়াপার: "diaper",
  ডাইপার: "diaper",
  ওয়াইপস: "wipes",
  লোশন: "lotion",
  শ্যাম্পু: "shampoo",
  পাউডার: "powder",
  সাবান: "soap",
  তেল: "oil",
  wipe: "wipes",
  diapers: "diaper",
  জুতা: "sneakers",
  স্নিকার্স: "sneakers",
  সিরাম: "serum",
  সানস্ক্রিন: "sunscreen",
  ফেসওয়াশ: "face wash",
  এস: "s",
  এয়ারপড: "airpods",
  powerbank: "power bank",
  earbud: "earbuds",
  tws: "earbuds",
  headphones: "headphone",
  sneaker: "sneakers",
  smartwatch: "smart watch",
  macbookpro: "macbook pro",
  macbookair: "macbook air",
  gpu: "graphics card",
  graphicscards: "graphics card",
  rxt: "rtx",
};

// খোঁজার সাথে সম্পর্কহীন শব্দ, বাদ যায়
const STOP = new Set(["দাম", "কত", "টাকা", "এর", "কিনতে", "চাই", "price", "bd", "in", "of", "the", "for", "a", "an"]);

const BN_DIGITS = /[০-৯]/g;
const toAsciiDigits = (text: string) => text.replace(BN_DIGITS, (d) => String(d.charCodeAt(0) - 0x09e6));

// ছোট হাতের অক্ষর, বাংলা সংখ্যা → ইংরেজি, "+" → plus, বাকি চিহ্ন ফাঁকা
const clean = (text: string) =>
  toAsciiDigits(text.normalize("NFC").toLowerCase())
    .replace(/\+/g, " plus ")
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, " ")
    .trim();

export const tokenize = (text: string) => (clean(text) ? clean(text).split(" ") : []);

// জোড়া লেখা শব্দ ভাঙা: "ম্যাকমিনি" → ম্যাক + মিনি, "আইফোন১৭প্রো" → আইফোন + 17 + প্রো।
// বাংলা অংশের প্রতিটা টুকরা হতে হবে চেনা এলিয়াস বা থাম-শব্দ, নাহলে শব্দটা অক্ষত থাকে;
// ইংরেজি/সংখ্যার টানা অংশ ভাঙা হয় না (মডেল: "17", "airpods"), শুধু চেনা এলিয়াস হলে সেটাই নেয়
const ALIAS_KEYS = Object.keys(ALIASES).sort((a, b) => b.length - a.length);
const SEGMENT_KEYS = [...ALIAS_KEYS, ...STOP].sort((a, b) => b.length - a.length);
const LATIN = /[0-9a-z]/;
const LATIN_RUN = /^[0-9a-z]+/;
const segmentCache = new Map<string, string[] | null>();

function segments(word: string): string[] | null {
  const cached = segmentCache.get(word);
  if (cached !== undefined) return cached;
  const parts: string[] = [];
  for (let at = 0; at < word.length; ) {
    const pool = LATIN.test(word[at]) ? ALIAS_KEYS : SEGMENT_KEYS;
    const key = pool.find((k) => word.startsWith(k, at));
    if (key) {
      parts.push(key);
      at += key.length;
      continue;
    }
    const run = LATIN.test(word[at]) ? word.slice(at).match(LATIN_RUN)?.[0] : undefined;
    // ফেলে যাওয়া এক অক্ষরের ইংরেজি টুকরা ("earbud|s") অর্থহীন শোর করে, শুধু সংখ্যা হলে রাখা যায় ("mac mini 4")
    if (!run || (run.length < 2 && !/^\d+$/.test(run))) return segmentCache.set(word, null), null;
    parts.push(run);
    at += run.length;
  }
  segmentCache.set(word, parts);
  return parts;
}

export function queryWords(query: string) {
  return tokenize(query)
    .flatMap((word) => {
      if (ALIASES[word]) return ALIASES[word].split(" ");
      return (segments(word) ?? [word]).flatMap((piece) => (ALIASES[piece] ?? piece).split(" "));
    })
    .filter((word) => word && !STOP.has(word));
}

// বানান ভুল কতটা মানা হবে: ৩ অক্ষরে একদম না ("jel"→"gel" এলিয়াসের কাজ), ৪–৭ অক্ষরে ১, বড়তে ২, খুব লম্বাতে ৩
const tolerance = (word: string) => (word.length < 4 ? 0 : word.length < 8 ? 1 : word.length < 11 ? 2 : 3);

// Damerau-Levenshtein (পাশাপাশি দুই অক্ষর উল্টে গেলে ১ গোনা হয়), সীমা ছাড়ালে থামে
function editDistance(a: string, b: string, limit: number) {
  if (Math.abs(a.length - b.length) > limit) return limit + 1;
  let prev2: number[] = [];
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const row = [i];
    let best = i;
    for (let j = 1; j <= b.length; j++) {
      const same = a[i - 1] === b[j - 1];
      let cost = Math.min(prev[j] + 1, row[j - 1] + 1, prev[j - 1] + (same ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) cost = Math.min(cost, prev2[j - 2] + 1);
      row[j] = cost;
      best = Math.min(best, cost);
    }
    if (best > limit) return limit + 1;
    [prev2, prev] = [prev, row];
  }
  return prev[b.length];
}

const isNumeric = (word: string) => /^\d+$/.test(word);

// একটা খোঁজার শব্দ একটা নামের শব্দের সাথে কতটা মেলে (০ = মেলে না)
function wordScore(query: string, word: string) {
  if (query === word) return 10;
  if (isNumeric(query)) {
    // "15" যেন "150ml" বা "1500" না ধরে; "a15", "s24" এর ভেতরের সংখ্যা ধরে
    const digits = word.match(/\d+/g);
    return digits?.some((d) => d === query) ? 7 : 0;
  }
  if (word.startsWith(query)) return 6 + 3 * (query.length / word.length);
  if (query.length >= 3 && word.includes(query)) return 4;
  const limit = tolerance(query);
  if (limit) {
    const distance = editDistance(query, word, limit);
    if (distance <= limit) return 5 - distance;
  }
  return 0;
}

interface Field {
  words: string[];
  weight: number;
}

export interface Indexed<T> {
  item: T;
  fields: Field[];
  // ব্র্যান্ড আর নাম এক সাথে, ফাঁকা ছাড়া: "galaxys24ultra" ধরে
  compact: string;
  phrase: string;
  nameLength: number;
}

const categoryTerms = (category: CategoryInfo) => [...tokenize(category.nameEn), ...tokenize(category.name).flatMap((w) => (ALIASES[w] ?? w).split(" "))];

export function indexProduct<T>(item: T, product: Product, categories?: CategoryInfo[]): Indexed<T> {
  const category = categories?.find((c) => c.slug === product.category);
  const parent = category?.parent ? categories?.find((c) => c.slug === category.parent) : undefined;
  const title = tokenize(`${product.brand} ${product.name}`);
  const categoryWords = [category, parent].filter(Boolean).flatMap((c) => categoryTerms(c!));
  return {
    item,
    fields: [
      { words: title, weight: 1 },
      { words: [...new Set((product.tags ?? []).flatMap(queryWords))], weight: 1 },
      { words: [...new Set(product.variants.flatMap((v) => tokenize(v.label)))], weight: 0.5 },
      { words: [...new Set(categoryWords)], weight: 0.6 },
    ],
    compact: title.join(""),
    phrase: title.join(" "),
    nameLength: title.length,
  };
}

// সব শব্দ মিললে স্কোর, নাহলে ০ (misses দিলে ততটা শব্দ না মিললেও চলে)। নাম যত ছোট আর যত বেশি অংশ মিলেছে, স্কোর তত বেশি ("iPhone 17" আগে, "iPhone 17 Pro Max" পরে)
export function scoreIndexed(entry: Indexed<unknown>, words: string[], misses = 0) {
  if (!words.length) return 1;
  let total = 0;
  let missed = 0;
  for (const query of words) {
    let best = 0;
    for (const { words: list, weight } of entry.fields) {
      for (const word of list) {
        const s = wordScore(query, word) * weight;
        if (s > best) best = s;
      }
    }
    if (!best && query.length >= 3 && entry.compact.includes(query)) best = 3;
    if (!best && ++missed > misses) return 0;
    total += best || -query.length;
  }
  const phrase = words.join(" ");
  if (entry.phrase.includes(phrase)) total += 5;
  else if (entry.compact.includes(words.join(""))) total += 3;
  return total + (3 * Math.min(words.length, entry.nameLength)) / entry.nameLength;
}

export interface Ranked<T> {
  item: T;
  score: number;
  // true: সব শব্দ মেলেনি, একটা বাদ দিয়ে কাছাকাছি মিল
  partial: boolean;
}

// আগে সব শব্দ মেলে এমন পণ্য; একটাও না থাকলে একটা শব্দ বাদ দিয়ে কাছাকাছি যা মেলে ("iphone 15" লিখলে খালি পাতার বদলে অন্য আইফোন)
export function rankItems<T>(entries: Indexed<T>[], query: string): Ranked<T>[] {
  const words = queryWords(query);
  if (!words.length) return entries.map((entry) => ({ item: entry.item, score: 1, partial: false }));
  const rank = (misses: number) =>
    entries
      .map((entry) => ({ item: entry.item, score: scoreIndexed(entry, words, misses), partial: misses > 0 }))
      .filter((r) => r.score > 0)
      .sort((a, b) => b.score - a.score);
  const exact = rank(0);
  if (exact.length || words.length < 2) return exact;
  // একটা বাদ দিয়েও না মিললে, ৩+ শব্দের খোঁজায় শেষ ভরসা: দুটো শব্দ বাদ দিয়ে কাছাকাছি যা আছে —
  // তবে কমপক্ষে ২টা খোঁজার শব্দ মিলতেই হবে, নইলে এক-শব্দের কাকতালীয় মিলে ভুল পণ্য ঢুকে যায়
  // ("red bean jel" লিখলে Redmi ফোন না)
  const one = rank(1);
  if (one.length || words.length < 3) return one;
  return entries
    .map((entry) => {
      const matched = words.filter((query) =>
        entry.fields.some(({ words: list }) => list.some((word) => wordScore(query, word) > 0)),
      ).length;
      const score = matched >= 2 ? scoreIndexed(entry, words, words.length) : 0;
      return { item: entry.item, score, partial: true };
    })
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score);
}

export function rankProducts<T>(items: T[], getProduct: (item: T) => Product, query: string, categories?: CategoryInfo[]) {
  return rankItems(
    items.map((item) => indexProduct(item, getProduct(item), categories)),
    query,
  );
}

export function matchesQuery(product: Product, query: string, categories?: CategoryInfo[]) {
  const words = queryWords(query);
  return !words.length || scoreIndexed(indexProduct(null, product, categories), words) > 0;
}

// খোঁজার কোনো শব্দ ক্যাটালগ, ক্যাটাগরি বা এলিয়াসের ভান্ডারে নেই — বানান ভুল হতে পারে ("maxbook")।
// পণ্য মিললেও পরামর্শ দেখানোর সিদ্ধান্ত এটাই দেয়
export function hasTypo<T>(items: T[], getProduct: (item: T) => Product, query: string, categories?: CategoryInfo[]): boolean {
  const words = queryWords(query);
  if (!tokenize(query).length || !words.length) return false;
  const counts = new Map<string, number>();
  const bump = (word: string) => counts.set(word, (counts.get(word) ?? 0) + 1);
  for (const item of items) {
    const product = getProduct(item);
    [...tokenize(`${product.brand} ${product.name}`), ...(product.tags ?? []).flatMap(queryWords)].forEach(bump);
  }
  categories?.flatMap(categoryTerms).forEach(bump);
  Object.values(ALIASES).forEach((en) => en.split(" ").forEach(bump));
  STOP.forEach(bump);
  return tokenize(query).some((raw) => !counts.has(raw) && queryWords(raw).some((word) => !isNumeric(word) && !counts.has(word)));
}

// খোঁজায় কিছু পেলে না কাছাকাছি খোঁজার শব্দ বানায় ("macbok air" → "macbook air")।
// প্রতিটা শব্দ একটা করে বদলে দেখে ওই খোঁজায় ফল আছে কিনা; যেগুলোতে আছে সেগুলোই পরামর্শ
export function suggestQueries<T>(items: T[], getProduct: (item: T) => Product, query: string, categories?: CategoryInfo[], limit = 4): string[] {
  const raw = tokenize(query);
  if (!raw.length || !queryWords(query).length) return [];
  // ক্যাটালগের শব্দ + এলিয়াস + থাম-শব্দ — এদের মধ্যেই কাছাকাছি শব্দ খোঁজা হয়
  const counts = new Map<string, number>();
  const bump = (word: string) => counts.set(word, (counts.get(word) ?? 0) + 1);
  for (const item of items) tokenize(`${getProduct(item).brand} ${getProduct(item).name}`).forEach(bump);
  Object.entries(ALIASES).forEach(([bn, en]) => {
    bn.split(" ").forEach(bump);
    en.split(" ").forEach(bump);
  });
  STOP.forEach(bump);
  const vocab = [...counts.keys()];
  // শিরোনামে কোন শব্দের পরে কোনটা বেশি আসে ("macbook" → "air", "pro") — পরামর্শ পূরা করতে
  const followers = new Map<string, Map<string, number>>();
  const link = (a: string, b: string) => {
    const inner = followers.get(a) ?? new Map();
    inner.set(b, (inner.get(b) ?? 0) + 1);
    followers.set(a, inner);
  };
  for (const item of items) {
    const words = tokenize(`${getProduct(item).brand} ${getProduct(item).name}`);
    for (let i = 0; i < words.length - 1; i++) link(words[i], words[i + 1]);
  }
  // ইংরেজি শব্দের বাংলা এলিয়াস ("air" → "এয়ার") — বাংলা খোঁজার পরামর্শও বাংলায় থাকে
  const bangla = /\p{Script=Bengali}/u.test(query);
  const toBangla = new Map<string, string>();
  for (const [bn, en] of Object.entries(ALIASES)) for (const w of en.split(" ")) if (!toBangla.has(w)) toBangla.set(w, bn);

  const phrases: { phrase: string; score: number }[] = [];
  const add = (phrase: string) => {
    const ranked = rankProducts(items, getProduct, phrase, categories);
    if (ranked.length) phrases.push({ phrase, score: ranked[0].score });
  };
  // শব্দভাণ্ডারে নেই এমন প্রতিটা শব্দের বদলে কাছাকাছি শব্দ: বানান ভুল, বা শুরুর অংশ মেলা শব্দ ("galaksi" → "galaxy", "আইপ্যাডপ্রোও" → "আইপ্যাড")
  const options = raw.map((word) => {
    if (counts.has(word) || isNumeric(word) || word.length < 3) return [word];
    const limitNear = tolerance(word);
    const near: { v: string; d: number }[] = [];
    for (const v of vocab) {
      const d = editDistance(word, v, limitNear);
      if (d >= 1 && d <= limitNear) near.push({ v, d });
      let common = 0;
      while (common < word.length && common < v.length && word[common] === v[common]) common++;
      const diff = Math.abs(word.length - v.length);
      if (common >= 4 && diff <= word.length / 2 && !near.some((x) => x.v === v)) near.push({ v, d: diff + 1 });
    }
    if (!near.length) return [word];
    near.sort((a, b) => a.d - b.d || (counts.get(b.v) ?? 0) - (counts.get(a.v) ?? 0));
    return near.slice(0, 2).map((x) => x.v);
  });
  // সব ভুল শব্দ একসাথে ঠিক করা চেষ্টা করে ("samsunng galaksi" → "samsung galaxy"); জোড়া বেশি হলে একবারে একটা
  const total = options.reduce((n, o) => n * o.length, 1);
  let combos: string[];
  if (total > 12) {
    combos = [];
    for (let i = 0; i < options.length; i++) {
      for (const o of options[i]) {
        if (o !== options[i][0]) combos.push(options.map((opts, j) => (j === i ? o : opts[0])).join(" "));
      }
    }
  } else {
    combos = options.reduce<string[]>((acc, opts) => acc.flatMap((base) => opts.map((o) => (base ? `${base} ${o}` : o))), [""]);
  }
  // চিপ আর খোঁজা দুটোই ব্যবহারকারীর ভাষায়: বাংলা খোঁজায় ইংরেজি প্রার্থীও বাংলা এলিয়াসে দেখায়
  const show = (word: string) => (bangla ? (toBangla.get(word) ?? word) : (ALIASES[word] ?? word));
  for (const combo of combos) {
    const phrase = combo.split(" ").map(show).join(" ");
    if (phrase === query.trim().toLowerCase()) continue; // নিজের লেখা শব্দই পরামর্শ হয় না
    add(phrase);
    // শেষ শব্দের জনপ্রিয় জোড়া ধরে ("macbook" → "macbook air", "macbook pro")
    const last = phrase.split(" ").at(-1)!;
    const tail = (ALIASES[last] ?? last).split(" ").at(-1)!;
    const popular = [...(followers.get(tail) ?? [])]
      .sort((a, b) => b[1] - a[1])
      .filter(([w, count]) => count >= 2 && (!bangla || toBangla.has(w)) && !phrase.includes(w))
      .slice(0, 2);
    for (const [w] of popular) add(`${phrase} ${show(w)}`);
  }
  phrases.sort((a, b) => b.score - a.score);
  const seen = new Set<string>();
  const out: string[] = [];
  for (const { phrase } of phrases) {
    const key = phrase.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(phrase);
    if (out.length >= limit) break;
  }
  return out;
}
