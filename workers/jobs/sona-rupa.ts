import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { getText } from "../lib/http";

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

export async function updateSonaRupa(): Promise<string> {
  const old: RatesFile = JSON.parse(readFileSync(FILE, "utf8"));
  const html = await getText(PAGE);
  const parsed = parseRates(html);
  const missing = Object.values(ID_BY_ROW).filter((id) => parsed[id] == null);
  if (!Object.keys(parsed).length) throw new Error("বাজুসের পাতায় কোনো রেট-সারিই পাওয়া যায়নি — পাতার গঠন বদলেছে হয়তো");
  if (missing.length) console.log(`sona_rupa: পাওয়া যায়নি, পুরনো দাম রাখা হলো — ${missing.join(", ")}`);

  const notice = noticeOf(html);
  const rates: Record<string, number> = { ...old.rates, ...parsed };
  const changed = Object.values(ID_BY_ROW).filter((id) => rates[id] != null && old.rates[id] !== rates[id]);

  if (!changed.length && old.noticeDate === notice.date && old.noticeSource === notice.source) {
    return `রেট অপরিবর্তিত — ঘোষণা ${notice.date} (${notice.source})`;
  }

  const history = changed.length ? [...old.history.filter((entry) => entry.date !== notice.date), { date: notice.date, rates }] : old.history;
  const next: RatesFile = { ...old, noticeDate: notice.date, noticeSource: notice.source, checkedAt: new Date().toISOString(), rates, history: history.slice(-HISTORY_MAX) };
  writeFileSync(FILE, `${JSON.stringify(next, null, 2)}\n`);

  const moves = changed.map((id) => `${LABEL[id]} ${bnNumber(old.rates[id] ?? 0)} → ${bnNumber(rates[id])}`).join(" · ");
  return changed.length
    ? `${moves} (গ্রামে) — ঘোষণা ${notice.date}, ${next.history.length} দিনের ইতিহাস`
    : `ঘোষণার তারিখ/সংস্করণ বদলেছে (${notice.date}) — দাম একই`;
}
