import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { render } from "../lib/browser";
import { message } from "../lib/errors";
import { CHALLENGE, getJson, getText, unblock } from "../lib/http";
import { jinaHtml } from "../lib/jina";

// বাজুসের ঘোষণা পাতা থেকে সোনা-রূপার প্রতি-গ্রাম দাম, ঘোষণার তারিখ (PDF-এর নামে) পড়ে
// data/rates/sona-rupa.json হালনাগাদ করে; বদল থাকলে ইতিহাসে নতুন পয়েন্ট বসে। ওয়ার্কফো বদলানো ফাইল commit করে push —
// তাতে rebuild deploy চালু হয়ে সাইটে পৌঁছায়।
const PAGE = "https://bajus.org/gold-price/";
const FILE = path.join(process.cwd(), "data", "rates", "sona-rupa.json");
const HISTORY_MAX = 30;

const ID_BY_ROW: Record<string, string> = {
  "gold-22": "sonar-22-karet",
  "gold-21": "sonar-21-karet",
  "gold-18": "sonar-18-karet",
  "gold-traditional": "sonar-procholito",
  "silver-22": "rupa-22-karet",
  "silver-21": "rupa-21-karet",
  "silver-18": "rupa-18-karet",
  "silver-traditional": "rupa-procholito",
};
const LABEL: Record<string, string> = {
  "sonar-22-karet": "সোনা ২২ক",
  "sonar-21-karet": "সোনা ২১ক",
  "sonar-18-karet": "সোনা ১৮ক",
  "sonar-procholito": "সোনা প্রচলিত",
  "rupa-22-karet": "রূপা ২২ক",
  "rupa-21-karet": "রূপা ২১ক",
  "rupa-18-karet": "রূপা ১৮ক",
  "rupa-procholito": "রূপা প্রচলিত",
};

interface RatesFile {
  noticeDate: string;
  noticeSource: string;
  checkedAt: string;
  world: { usdPerOz: number; bdtPerUsd: number };
  rates: Record<string, number>;
  history: { date: string; rates: Record<string, number> }[];
}

const MONTHS: Record<string, number> = { Jan: 1, Feb: 2, Mar: 3, Apr: 4, May: 5, Jun: 6, Jul: 7, Aug: 8, Sep: 9, Oct: 10, Nov: 11, Dec: 12 };

const cellText = (html: string) =>
  html
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();

// ঘোষণার তারিখ পাতার PDF লিঙ্কের নামে লুকানো — "11-Dec-2026 v2.pdf"
const noticeOf = (html: string): { date: string; source: string } => {
  const match = /href="([^"]*?([0-9]{2})-([A-Za-z]{3})-([0-9]{4})(?:%20|\s)?(?:v([0-9]+))?)\.pdf"/i.exec(html);
  if (!match) {
    const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dhaka" }).format(new Date());
    return { date: today, source: PAGE };
  }
  const month = MONTHS[match[3][0].toUpperCase() + match[3].slice(1).toLowerCase()];
  if (!month) throw new Error(`ঘোষণার PDF-এর মাস বোঝা যায়নি: ${match[0]}`);
  const date = `${match[4]}-${String(month).padStart(2, "0")}-${match[2]}`;
  return { date, source: decodeURIComponent(match[1]) + ".pdf" };
};

const parseRates = (html: string): Record<string, number> => {
  const found: Record<string, number> = {};
  for (const [, row] of html.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/g)) {
    const text = cellText(row);
    const price = /([\d,]+)\s*BDT\s*\/\s*GRAM/i.exec(text);
    if (!price) continue;
    const trad = /TRADITIONAL\s+(Gold|Silver)/i.exec(text);
    const karat = trad ? null : /(\d+)\s*KARAT\s+(Gold|Silver)/i.exec(text);
    if (!trad && !karat) continue;
    const kind = (trad ? trad[1] : karat![2]).toLowerCase();
    const key = `${kind}-${trad ? "traditional" : karat![1]}`;
    const id = ID_BY_ROW[key];
    if (id) found[id] = Number(price[1].replace(/,/g, ""));
  }
  return found;
};

const bnNumber = (value: number) => value.toLocaleString("bn-BD");

// বাজুস GitHub-এর datacenter IP-কে Cloudflare-চ্যালেঞ্জ দেয় (ক্রন ৩ রান এভাবেই ব্যর্থ হয়েছিল)।
// চ্যালেঞ্জ বা খালি পাতা পেলে Jina Reader নিজেদের সার্ভার দিয়ে কাঁচা HTML এনে দেয় (workers/lib/jina.ts);
// Jina-ও এখন চ্যালেঞ্জ খায়, তাই শেষ চেষ্টা আসল chromium — চ্যালেঞ্জটা নিজেই পাস করে (workers/lib/browser.ts)
const usable = (html: string | null): html is string => Boolean(html && !CHALLENGE.test(html.slice(0, 5000)) && Object.keys(parseRates(html)).length);

// সব পথ আটকে গেলে শেষ ভরসা: বাজুসের ঘোষণা থেকে বানানো খোলা JSON API (প্রতি গ্রামে দাম, ৮ ধরনই)
const MIRROR = "https://gold-price.bd/api";
const MIRROR_KEYS: ["gold" | "silver", "k22" | "k21" | "k18" | "traditional", string][] = [
  ["gold", "k22", "sonar-22-karet"],
  ["gold", "k21", "sonar-21-karet"],
  ["gold", "k18", "sonar-18-karet"],
  ["gold", "traditional", "sonar-procholito"],
  ["silver", "k22", "rupa-22-karet"],
  ["silver", "k21", "rupa-21-karet"],
  ["silver", "k18", "rupa-18-karet"],
  ["silver", "traditional", "rupa-procholito"],
];

interface MirrorPrice {
  lastUpdate?: string;
  latest?: Record<string, number>;
}

const fetchMirrorRates = async (): Promise<Record<string, number>> => {
  const found: Record<string, number> = {};
  for (const commodity of ["gold", "silver"] as const) {
    const data = (await getJson(`${MIRROR}/${commodity}/latest.json`)) as MirrorPrice | null;
    if (!data?.latest) continue;
    console.log(`sona_rupa: ${commodity} আয়না থেকে — ${data.lastUpdate ?? "তারিখ নেই"}`);
    for (const [kind, key, id] of MIRROR_KEYS) if (kind === commodity && typeof data.latest[key] === "number") found[id] = data.latest[key];
  }
  if (!Object.keys(found).length) throw new Error("আয়নার API-তেও রেট নেই");
  return found;
};

const fetchRatesHtml = async (): Promise<string> => {
  const attempt = async (label: string, work: () => Promise<string | null>): Promise<string | null> => {
    try {
      const html = await work();
      if (usable(html)) return html;
      console.warn(`sona_rupa: ${label} থেকে রেট-সারি আসেনি`);
    } catch (error) {
      console.warn(`sona_rupa: ${label} ব্যর্থ — ${message(error)}`);
    }
    return null;
  };

  const plain = await attempt("সাধারণ ডাক", () => getText(PAGE));
  if (plain) return plain;
  const viaJina = await attempt("Jina Reader", () => jinaHtml(PAGE));
  if (viaJina) {
    console.log("sona_rupa: সাধারণ ডাকে পাতা আসেনি, Jina দিয়ে এসেছে");
    return viaJina;
  }
  // আগের চেষ্টায় বাজুসের হোস্ট আটকানো থাকলে ব্রাউজারও না খুলেই ফিরে যেত; মোছে আবার চেষ্টা
  unblock(new URL(PAGE).host);
  const viaBrowser = await attempt("ব্রাউজার", () => render(PAGE, "table.gold-table"));
  if (viaBrowser) {
    console.log("sona_rupa: Jina-ও চ্যালেঞ্জ খেয়েছে, ব্রাউজার দিয়ে এসেছে");
    return viaBrowser;
  }
  throw new Error("বাজুসের পাতায় রেট-সারি পাওয়া যায়নি — চ্যালেঞ্জ বা পাতার গঠন বদলেছে হয়তো");
};

const dhakaToday = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dhaka" }).format(new Date());

export async function updateSonaRupa(): Promise<string> {
  const old: RatesFile = JSON.parse(readFileSync(FILE, "utf8"));
  // বাজুসের পাতা না এলে ঘোষণার তারিখ/লিঙ্ক পুরনোই থাকে (মিথ্যা তারিখ বসানো হয় না); দাম আসে আয়না থেকে
  const html = await fetchRatesHtml().catch((error) => {
    console.warn(`sona_rupa: ${message(error)}`);
    return null;
  });
  const parsed = html ? parseRates(html) : await fetchMirrorRates();
  const missing = Object.values(ID_BY_ROW).filter((id) => parsed[id] == null);
  if (missing.length) console.log(`sona_rupa: পাওয়া যায়নি, পুরনো দাম রাখা হলো — ${missing.join(", ")}`);

  const notice = html ? noticeOf(html) : null;
  const noticeDate = notice?.date ?? old.noticeDate;
  const noticeSource = notice?.source ?? old.noticeSource;
  const rates: Record<string, number> = { ...old.rates, ...parsed };
  const changed = Object.values(ID_BY_ROW).filter((id) => rates[id] != null && old.rates[id] !== rates[id]);
  const noticeChanged = old.noticeDate !== noticeDate || old.noticeSource !== noticeSource;

  // প্রতি সফল যাচাইয়েই checkedAt বসে — দাম না বদলালেও পাতার "আজ যাচাই করা" চিপ সত্যি থাকে
  // ঘোষণা না পড়া গেলে ইতিহাসের তারিখ আজকের দিন (দামটা তখনই দেখা)
  const pointDate = notice?.date ?? dhakaToday();
  const history = changed.length ? [...old.history.filter((entry) => entry.date !== pointDate), { date: pointDate, rates }] : old.history;
  const next: RatesFile = { ...old, noticeDate, noticeSource, checkedAt: new Date().toISOString(), rates, history: history.slice(-HISTORY_MAX) };
  writeFileSync(FILE, `${JSON.stringify(next, null, 2)}\n`);

  const via = notice ? "" : " (আয়না থেকে, ঘোষণার লিঙ্ক আগের)";
  const moves = changed.map((id) => `${LABEL[id]} ${bnNumber(old.rates[id] ?? 0)} → ${bnNumber(rates[id])}`).join(" · ");
  return changed.length
    ? `${moves} (গ্রামে)${via} — ঘোষণা ${noticeDate}, ${next.history.length} পয়েন্ট ইতিহাস`
    : noticeChanged
      ? `ঘোষণার তারিখ/সংস্করণ বদলেছে (${noticeDate}) — দাম একই`
      : `রেট অপরিবর্তিত${via}, যাচাই-সময় হালনাগাদ — ঘোষণা ${noticeDate} (${noticeSource})`;
}
