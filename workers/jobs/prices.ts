import { all, db } from "../lib/db";
import { aiRead, aiReadNote } from "../lib/ai-page";
import { jinaRead } from "../lib/jina";
import { Disallowed, NotFound, StoreBlocked, message } from "../lib/errors";
import { groupBy, pool } from "../lib/pool";
import { sleep } from "../lib/sleep";
import { candidates, missingFrom, single } from "../lib/variants";
import type { Page } from "../stores/page";
import { applyApproved } from "../services/apply-approved";
import { autoReview } from "../services/auto-review";
import { autoVersions } from "../services/auto-version";
import { markGone, refreshOffer, saveOfferDelivery, saveOfferWarranty, saveProductImage } from "../services/offers";
import { readPage } from "../stores/page";
import { storeFor } from "../stores";
import { isLocalUrl } from "../stores/local";
import { deadline } from "./budget";
import { blockedNote, count } from "./summary";

interface OfferRow {
  id: string;
  variant_id: string;
  seller_id: string;
  url: string;
  price: number;
  condition: string;
  variant_key: string | null;
  variants: { label: string; products: { name: string; variants: { label: string }[] } | null } | null;
  source: string;
  published: boolean;
  sellers: { name: string; kind: string } | null;
}

interface Tally {
  checked: number;
  changed: number;
  anomaly: number;
  unmatched: number;
  failed: number;
  blocked: number;
  ai: number;
  jina: number;
  booking: number;
  gone: number;
}

// run শুরু থেকে গোনা, workflow timeout ৪৫ মিনিটের ভেতরে। ধীর দোকান (`pace`) নিজের পুরো তালিকা শেষ করতে পারে না,
// তাই ধাপ ভাগ করা না থাকলে ফলব্যাক আর AI যাচাই কোনোদিন সময় পায় না। ফলব্যাক সরাসরি পড়ার সাথেই চলে
// GitHub এর job ৪৫ মিনিটে মারা যায়; ঘরের runner এ সেই সীমা নেই, তাই ধীর দোকান (browser, ধীর সাইট) একবারেই শেষ হয়
const MINUTES = { github: { direct: 15, fallback: 22, total: 28 }, local: { direct: 60, fallback: 70, total: 80 } };
const QUEUE_WAIT_MS = 1000;
// এর কম পাতা পড়া গেলে দাম-ছাড়া পাতাকে "স্টকে নেই" নয়, parser ভাঙা ধরা হয়
const STORE_READS_TRUSTED = 3;

const label = (row: OfferRow) => `${row.variants?.products?.name ?? ""} ${row.variants?.label ?? ""}`.trim();

// এক পাতার সব ভার্সনের দাম বসানো; অন্তত একটা মিললে তবেই পাতার ছবি নেওয়া
async function applyPage(page: Page, group: OfferRow[], storeName: string, tally: Tally, unmatched: string[]) {
  const url = group[0].url;
  let matched: OfferRow | null = null;
  const gone: string[] = [];
  const verified: string[] = [];
  for (const row of group) {
    const siblings = row.variants?.products?.variants.map((v) => v.label) ?? [];
    const target = { product: row.variants?.products?.name ?? "", label: row.variants?.label ?? "", siblings, condition: row.condition, price: row.price, key: row.variant_key };
    const found = single(candidates(page.offers, target, group.length === 1));
    const sellerName = row.sellers?.name ?? storeName;
    if (!found && missingFrom(page.offers, target)) {
      gone.push(row.id);
      continue;
    }
    if (!found) {
      tally.unmatched++;
      unmatched.push(`${label(row)} (${sellerName})`);
      continue;
    }
    const result = await refreshOffer(
      { id: row.id, variantId: row.variant_id, sellerId: row.seller_id, url, price: row.price, productLabel: label(row), sellerName, hidden: !row.published },
      found,
    );
    verified.push(row.id);
    matched ??= row;
    tally.checked++;
    if (result === "changed") tally.changed++;
    if (result === "anomaly") tally.anomaly++;
    if (result === "booking") tally.booking++;
  }
  if (gone.length) {
    await markGone(gone);
    tally.gone += gone.length;
  }
  if (matched) await saveProductImage(matched.variant_id, page.image);
  // পাতা থেকে পাওয়া চার্জ/warranty ওই দোকান-পণ্যের অফারে বসে, দোকানের এক নীতিতে নয়
  if (verified.length && page.delivery) await saveOfferDelivery(verified, page.delivery.found, page.delivery.source);
  if (verified.length && page.warranty) await saveOfferWarranty(verified, page.warranty);
}

// প্রতিটা লিংক একবার পড়া হয়, ওই পাতার সব ভার্সনের দাম একসাথে; সবচেয়ে পুরনো যাচাই আগে।
// অ্যাডমিনের হাতে বসানো দামও, যদি বিক্রেতার ওয়েবসাইট থাকে
export async function refreshPrices(): Promise<string> {
  const { applied, failed: notApplied, kept } = await applyApproved();
  const offers = await all<OfferRow>((from, to) =>
    db()
      .from("offers")
      .select("id, variant_id, seller_id, url, price, condition, source, published, variant_key, variants(label, products(name, variants(label))), sellers(name, kind)")
      .in("source", ["site", "admin"])
      .not("url", "is", null)
      .order("checked_at")
      .order("id")
      .range(from, to),
  );
  // ঘরের IP থেকে পড়ার দোকান (workers/stores/local.ts) শুধু local_prices জবে; prices এদের ছোঁয় না
  const localRun = Boolean(process.env.LOCAL_JOB);
  const rows = offers
    .filter((row) => row.source === "site" || row.sellers?.kind === "website")
    .filter((row) => isLocalUrl(row.url) === localRun);
  const tally: Tally = { checked: 0, changed: 0, anomaly: 0, unmatched: 0, failed: 0, blocked: 0, ai: 0, jina: 0, booking: 0, gone: 0 };
  const minutes = localRun ? MINUTES.local : MINUTES.github;
  const directDone = deadline(minutes.direct);
  const fallbackDone = deadline(minutes.fallback);
  const outOfTime = deadline(minutes.total);
  const errors: string[] = [];
  const unmatched: string[] = [];
  const blocked: OfferRow[][] = [];
  const noPrice: OfferRow[][] = [];
  const storeReads = new Map<string, number>();

  const pages = [...groupBy(rows, (row) => row.url).values()];
  const perStore = groupBy(pages, (group) => storeFor(group[0].url).id);
  let directOver = false;
  const direct = Promise.all(
    [...perStore.values()].map((groups) =>
      pool(
        groups,
        2,
        async (group) => {
          const { url } = group[0];
          const store = storeFor(url);
          try {
            const page = await readPage(store, url);
            if (!page) {
              noPrice.push(group);
              return;
            }
            storeReads.set(store.id, (storeReads.get(store.id) ?? 0) + 1);
            await applyPage(page, group, store.name, tally, unmatched);
          } catch (error) {
            if (error instanceof NotFound) {
              await markGone(group.map((row) => row.id));
              tally.checked += group.length;
            } else if (error instanceof StoreBlocked) {
              blocked.push(group);
            } else if (error instanceof Disallowed) {
              tally.blocked += group.length;
            } else {
              // কানেকশন টাইমআউট বা নেটওয়ার্ক ড্রপ (যেমন Chaldal) হলে সরাসরি Jina ফলব্যাকে পাঠানো, যাতে দাম মিস না হয়
              if (/timeout|aborted|fetch failed|econnreset|etimedout/i.test(message(error))) {
                blocked.push(group);
              } else {
                tally.failed += group.length;
                errors.push(message(error));
              }
            }
          }
        },
        directDone,
      ),
    ),
  ).finally(() => {
    directOver = true;
  });

  // দোকান GitHub-এর IP আটকালে ফলব্যাক, সরাসরি পড়ার পাশাপাশি সারি থেকে সমান্তরালে, যাতে সময় বাঁচে:
  // আগে Jina Reader (ওদের সার্ভারের HTML-এ আমাদের নিজের parser), তারপর Gemini-র url_context
  // (Google-এর সার্ভার)। না পড়া গেলে আগের মতো বাদ; সময় ফুরালে পরের বার। পড়া ফলও একই যাচাই আর
  // সীমার ভেতর দিয়ে যায়।
  const FALLBACK_CONCURRENCY = process.env.JINA_API_KEY ? 4 : 2;
  const fallback = async () => {
    const worker = async () => {
      while (!fallbackDone()) {
        const group = blocked.shift();
        if (!group) {
          if (directOver) return;
          await sleep(QUEUE_WAIT_MS);
          continue;
        }
        await readBlocked(group);
      }
    };
    await Promise.all(Array.from({ length: FALLBACK_CONCURRENCY }, () => worker()));
  };
  const readBlocked = async (group: OfferRow[]) => {
    let page = await jinaRead(storeFor(group[0].url), group[0].url);
    const viaJina = !!page;
    if (page) tally.jina += group.length;
    else page = await aiRead(group[0].url);
    if (!page) {
      tally.blocked += group.length;
      return;
    }
    if (!viaJina) tally.ai += group.length;
    try {
      await applyPage(page, group, storeFor(group[0].url).name, tally, unmatched);
    } catch (error) {
      tally.failed += group.length;
      errors.push(message(error));
    }
  };
  await Promise.all([direct, fallback()]);

  // একই run-এ দোকানের অন্য পাতা ঠিকঠাক পড়া গেলে দাম-ছাড়া পাতা মানে স্টক শেষ/প্রি-অর্ডার/আসন্ন
  for (const group of noPrice) {
    if ((storeReads.get(storeFor(group[0].url).id) ?? 0) >= STORE_READS_TRUSTED) {
      await markGone(group.map((row) => row.id));
      tally.gone += group.length;
    } else {
      tally.failed += group.length;
      errors.push(`${group[0].url}: দাম পাওয়া যায়নি`);
    }
  }

  if (rows.length > 0 && tally.checked === 0) throw new Error(`একটা দামও আনা যায়নি${blockedNote()}; ${errors.slice(0, 3).join("; ")}`);
  // AI যাচাইয়ের আগে, নইলে নতুন কনফিগ "ক্যাটালগে নেই" বলে বাতিল হয়ে যেত
  const versions = outOfTime() ? null : await autoVersions(outOfTime).catch((error) => message(error));
  // সবার শেষে, তাই আজকের অনুমোদন বসে পরের run এ; মাঝে অ্যাডমিন ফিরিয়ে নিতে পারেন। লোকাল run এও চলে: আটকানো দোকানের পাতা মিলিয়ে দেখা GitHub থেকে যায় না
  const reviewed = outOfTime() ? null : await autoReview(outOfTime).catch((error) => ({ approved: 0, rejected: 0, left: 0, errors: [message(error)] }));
  const skipped = rows.length - tally.checked - tally.unmatched - tally.failed - tally.blocked - tally.gone;
  return [
    `${count(tally.checked, "দেখেছে")}, ${count(tally.changed, "দাম বদলেছে")}`,
    tally.anomaly ? `${count(tally.anomaly, "সন্দেহজনক")} যাচাইয়ে` : "",
    tally.booking ? `${count(tally.booking, "বুকিং বা কিস্তির অংক মনে হয়েছে — আগের দামই রাখা হয়েছে")}` : "",
    tally.gone ? `${count(tally.gone, "দাম")} দোকানে আর নেই (ভার্সন বাদ বা পাতায় দাম নেই), স্টকে নেই করা হয়েছে` : "",
    tally.unmatched ? `${count(tally.unmatched, "ভার্সন পাতায় মেলেনি")}: ${unmatched.slice(0, 5).join(", ")}` : "",
    tally.failed ? `${count(tally.failed, "ব্যর্থ")}: ${errors.slice(0, 3).join("; ")}` : "",
    tally.blocked ? `${count(tally.blocked, "দাম")} দোকান আটকে রাখায় বাদ${aiReadNote()}` : "",
    tally.jina ? `${count(tally.jina, "দাম")} Jina-র সার্ভার দিয়ে পড়া পাতা থেকে` : "",
    tally.ai ? `${count(tally.ai, "দাম")} AI পড়া পাতা থেকে` : "",
    skipped > 0 ? `${count(skipped, "সময়ে কুলায়নি, পরের বার")}` : "",
    applied ? `${count(applied, "অনুমোদিত")} বসানো হয়েছে` : "",
    notApplied.length ? `${count(notApplied.length, "অনুমোদিত")} বসানো যায়নি: ${notApplied.slice(0, 3).join("; ")}` : "",
    kept.length ? `${count(kept.length, "অনুমোদিত")} বসানো হয়নি, কারণ ওই ভার্সনে দোকানের অন্য লিংকের দাম আগে থেকেই আছে: ${kept.slice(0, 3).join("; ")}` : "",
    typeof versions === "string" ? `নতুন ভার্সন খোঁজায় সমস্যা: ${versions}` : "",
    versions && typeof versions !== "string" && versions.added.length ? `${count(versions.added.length, "নতুন ভার্সন")} যোগ: ${versions.added.slice(0, 3).join(", ")}` : "",
    reviewed && reviewed.approved + reviewed.rejected ? `যাচাই বাকি থেকে AI ${count(reviewed.approved, "অনুমোদন")}, ${count(reviewed.rejected, "বাতিল")} (${count(reviewed.left, "মানুষের জন্য")})` : "",
    reviewed?.errors.length ? `AI যাচাইয়ে সমস্যা: ${reviewed.errors.slice(0, 2).join("; ")}` : "",
  ]
    .filter(Boolean)
    .join(", ") + blockedNote();
}
