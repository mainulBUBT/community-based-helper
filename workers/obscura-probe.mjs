// GitHub-এর IP থেকে কোন দোকান Cloudflare challenge দেয়, আর Obscura (আসল V8 রেন্ডার,
// stealth) সেখান থেকে পার কি না — সেটাই এই probe মাপে। প্রতি দোকানে দুই ভাবে যাওয়া হয়:
// সাধারণ fetch (চলতি worker-এর পথ) আর obscura fetch --stealth। রেজাল্ট শুধু লগে যায়।
import { execFile } from "node:child_process";
import { readFileSync } from "node:fs";
import { promisify } from "node:util";

const run = promisify(execFile);
const OBSCURA = process.env.OBSCURA ?? "obscura";
const USER_AGENT = "DordamBot/1.0 (+https://dordam.app/about; price comparison)";
const HEADERS = { "user-agent": USER_AGENT, "accept-language": "en-US,en;q=0.9,bn;q=0.8" };

// http.ts-এর CHALLENGE-এ challenge-platform-ও আছে, কিন্তু পাস করা পাতাতেও Cloudflare-এর
// বেকন স্ক্রিপ্টে ওই শব্দ থাকে — তাই এখানে শুধু সত্যিকারের challenge-এর চিহ্ন আর খালি পাতা ধরা হয়
const isChallenge = (html) =>
  /just a moment|attention required|cf-browser-verification|cf-chl/i.test(html.slice(0, 5000)) || html.length < 1000;
const titleOf = (html) => html.match(/<title[^>]*>([^<]{0,140})/i)?.[1]?.trim() ?? "(title নেই)";

const STORES = [
  ["sumashtech", "https://www.sumashtech.com/product/iphone-18-pro"],
  ["gadgetandgear", "https://gadgetandgear.com/product/iphone-18-pro"],
  ["kry", "https://kryinternational.com/products/iphone-18-pro"],
  ["gadgetbreeze", "https://gadgetbreeze.com.bd/product/xiaomi-redmi-watch-6-active/"],
];

const plain = async (url) => {
  const at = Date.now();
  try {
    const res = await fetch(url, { headers: HEADERS, signal: AbortSignal.timeout(30_000) });
    const html = await res.text();
    return `HTTP ${res.status}, ${(html.length / 1024).toFixed(0)}KB, ${Date.now() - at}ms, challenge=${isChallenge(html)}, title="${titleOf(html)}"`;
  } catch (e) {
    return `ব্যর্থ (${Date.now() - at}ms): ${e.cause?.code ?? e.message}`;
  }
};

const obscura = async (url) => {
  const out = `/tmp/obscura-${Math.random().toString(36).slice(2)}.html`;
  const at = Date.now();
  try {
    await run(OBSCURA, ["fetch", url, "--stealth", "--dump", "html", "--output", out, "--quiet", "--timeout", "45"], { timeout: 90_000 });
    const html = readFileSync(out, "utf8");
    return `${(html.length / 1024).toFixed(0)}KB, ${Date.now() - at}ms, challenge=${isChallenge(html)}, title="${titleOf(html)}"`;
  } catch (e) {
    return `ব্যর্থ (${Date.now() - at}ms): ${String(e.message).split("\n")[0]}`;
  }
};

console.log(`obscura: ${OBSCURA}`);
console.log(await run(OBSCURA, ["--version"]).then((r) => r.stdout.trim()).catch(() => "(version পাওয়া যায়নি)"));

for (const [name, url] of STORES) {
  console.log(`\n== ${name} — ${url}`);
  console.log(`  plain  : ${await plain(url)}`);
  console.log(`  obscura: ${await obscura(url)}`);
}
