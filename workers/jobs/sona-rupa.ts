import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { render } from "../lib/browser";
import { message } from "../lib/errors";
import { CHALLENGE, getText, unblock } from "../lib/http";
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

export async function updateSonaRupa(): Promise<string> {
  const old: RatesFile = JSON.parse(readFileSync(FILE, "utf8"));
  const html = await fetchRatesHtml();
  const parsed = parseRates(html);
  const missing = Object.values(ID_BY_ROW).filter((id) => parsed[id] == null);
  if (missing.length) console.log(`sona_rupa: পাওয়া যায়নি, পুরনো দাম রাখা হলো — ${missing.join(", ")}`);

  const notice = noticeOf(html);
  const rates: Record<string, number> = { ...old.rates, ...parsed };
  const changed = Object.values(ID_BY_ROW).filter((id) => rates[id] != null && old.rates[id] !== rates[id]);
  const noticeChanged = old.noticeDate !== notice.date || old.noticeSource !== notice.source;

  // প্রতি সফল যাচাইয়েই checkedAt বসে — দাম না বদলালেও পাতার "আজ যাচাই করা" চিপ সত্যি থাকে
  const history = changed.length ? [...old.history.filter((entry) => entry.date !== notice.date), { date: notice.date, rates }] : old.history;
  const next: RatesFile = { ...old, noticeDate: notice.date, noticeSource: notice.source, checkedAt: new Date().toISOString(), rates, history: history.slice(-HISTORY_MAX) };
  writeFileSync(FILE, `${JSON.stringify(next, null, 2)}\n`);

  const moves = changed.map((id) => `${LABEL[id]} ${bnNumber(old.rates[id] ?? 0)} → ${bnNumber(rates[id])}`).join(" · ");
  return changed.length
    ? `${moves} (গ্রামে) — ঘোষণা ${notice.date}, ${next.history.length} পয়েন্ট ইতিহাস`
    : noticeChanged
      ? `ঘোষণার তারিখ/সংস্করণ বদলেছে (${notice.date}) — দাম একই`
      : `রেট অপরিবর্তিত, যাচাই-সময় হালনাগাদ — ঘোষণা ${notice.date} (${notice.source})`;
}
