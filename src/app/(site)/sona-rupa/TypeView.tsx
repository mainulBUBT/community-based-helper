"use client";

import { CalendarClock, ExternalLink, Gem, Globe, Landmark, ReceiptText, Recycle, Scale, ShieldCheck, TrendingDown, TrendingUp, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { useMemo } from "react";
import { PriceChart } from "@/components/product/PriceChart";
import { Panel } from "@/components/ui/Panel";
import { SellerLogo } from "@/components/seller/SellerLogo";
import { VerifiedBadge } from "@/components/seller/VerifiedBadge";
import { useI18n } from "@/hooks/useI18n";
import { BAJUS, CHECKED_AT, NOTICE_SOURCE, OLD_GOLD_CUT, RATES, UPDATED_LABEL, VORI_GRAMS, historyFor, offerFor, oldGoldValue, perAna, perRati, premiumOverWorld, rateById, worldPerGramPure, worldVoriEquivalent, WORLD } from "./rates";
import { FreshnessChip } from "./Freshness";
import { formatTaka } from "@/utils/format";

const usd = (n: number, lang: "bn" | "en") => `$${n.toLocaleString(lang === "bn" ? "bn-BD" : "en-US")}`;

export function TypeView({ id }: { id: string }) {
  const { lang, num } = useI18n();
  const rate = rateById(id);

  const offers = useMemo(() => [offerFor(rate)], [rate]);
  const history = useMemo(() => historyFor(rate), [rate]);

  const facts: [LucideIcon, string, string][] = [
    [Landmark, "কারা ঠিক করে", "বাংলাদেশ জুয়েলার্স সমিতি (বাজুস) — দেশের সব দোকান এই রেটই মানে"],
    [ReceiptText, "রেটটায় কী ধরা", "ধাতুর সর্বোচ্চ খুচরা মূল্য; গহনার নকশা বা গাজ খরচ এর সাথে আলাদা যোগ হয়"],
    [Scale, "একক", "১ ভরি = ১৬ আনা = ১১.৬৬৪ গ্রাম"],
    [CalendarClock, "কবে বদলায়", "বাজুস নতুন দাম ঘোষণা করলে — আমরা দিনে দুবার দেখে বসিয়ে দিই"],
    [ShieldCheck, "দোকানে কেনার সময়", "রসিদ নিন আর হলমার্ক যাচাই করুন; ভাঙার দাম দোকানভেদে আলাদা হয়"],
  ];

  return (
    <div className="flex flex-1 flex-col gap-4 pb-20">
      <nav className="flex items-center gap-1.5 text-[12.5px] text-dim">
        <Link href="/sona-rupa/" className="font-semibold text-brand-text hover:underline">সোনা-রূপা</Link>
        <span aria-hidden="true">/</span>
        <span className="truncate">{rate.short}</span>
      </nav>

      <div className="inline-flex flex-wrap rounded-md border border-line bg-surface-2 p-1">
        {RATES.map((r) => (
          <Link
            key={r.id}
            href={`/sona-rupa/?type=${r.id}`}
            className={`flex h-9 items-center rounded px-3.5 text-sm font-medium transition-colors ${r.id === rate.id ? "bg-surface text-ink shadow-sm" : "text-dim hover:text-ink"}`}
          >
            {r.short}
          </Link>
        ))}
      </div>

      <div className="relative overflow-hidden rounded-lg border border-line bg-surface p-4 md:p-6">
        {rate.kind === "gold" ? (
          <Gem aria-hidden="true" className="pointer-events-none absolute -top-3 -right-3 size-20 text-gold/10" />
        ) : (
          <Gem aria-hidden="true" className="pointer-events-none absolute -top-3 -right-3 size-20 text-dim/10" />
        )}
        <span className="flex items-center gap-1.5 text-xs font-semibold tracking-wider text-brand uppercase">
          {rate.kind === "gold" ? <Gem size={13} aria-hidden="true" /> : <Scale size={13} aria-hidden="true" />}
          সোনা-রূপা · বাজুস ঘোষিত
        </span>
        <h1 className="mt-1 text-[20px] leading-tight font-semibold tracking-tight text-ink md:text-[24px]">{rate.name}</h1>
        <div className="mt-4 flex flex-col gap-2 border-y border-line-soft py-4">
          <span className="text-[13px] font-medium text-dim">আজকের রেট (প্রতি ভরি)</span>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="text-[24px] leading-none font-bold tracking-tight text-ink md:text-[28px]">{formatTaka(rate.vori, lang)}</span>
            {rate.change != null && rate.change !== 0 && (
              <span className={`flex items-center gap-1 rounded px-1.5 py-0.5 text-xs font-semibold ${rate.change > 0 ? "bg-sale-soft text-sale" : "bg-accent-soft text-accent"}`}>
                {rate.change > 0 ? <TrendingDown size={13} aria-hidden="true" /> : <TrendingUp size={13} aria-hidden="true" />}
                {formatTaka(Math.abs(rate.change), lang)} {rate.change > 0 ? "কম" : "বেশি"}
              </span>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
            <SellerLogo seller={BAJUS} size={22} />
            <span className="font-medium text-ink">বাজুস — জাতীয় ঘোষিত রেট</span>
            <VerifiedBadge verified lang={lang} />
            <span className="rounded-xs bg-ok-soft px-1.5 py-0.5 text-[11px] font-bold text-ok">অফিসিয়াল</span>
            <span className="text-dim">· বাজুস ঘোষিত</span>
            <FreshnessChip checkedAt={CHECKED_AT} compact />
          </div>
          <div className="grid grid-cols-3 gap-2.5">
            {[
              { label: "প্রতি গ্রাম", value: rate.gram },
              { label: "প্রতি আনা", value: perAna(rate.vori) },
              { label: "প্রতি রতি", value: perRati(rate.vori) },
            ].map(({ label, value }) => (
              <div key={label} className="flex flex-col gap-0.5 rounded-md border border-line-soft bg-surface-2/40 px-3 py-2">
                <span className="text-[11px] text-dim">{label}</span>
                <span className="text-[15px] leading-tight font-bold tracking-tight text-ink tabular-nums">{formatTaka(value, lang)}</span>
              </div>
            ))}
          </div>
          <span className="text-[12.5px] text-dim">
            ১ ভরি = ১৬ আনা = ৯৬ রতি ≈ ১১.৬৬৪ গ্রাম · দোকানে নকশা বা গাজ খরচ আলাদা যোগ হয়
          </span>
        </div>
      </div>

      {rate.kind === "gold" && rate.karat != null && (
        <div className="rounded-lg border border-line-soft bg-surface p-4 md:p-5">
          <h2 className="flex items-center gap-2 text-[15px] font-bold text-ink">
            <span className="flex size-8 items-center justify-center rounded-full bg-brand-soft text-brand-text">
              <Globe size={16} aria-hidden="true" />
            </span>
            বাংলাদেশ বনাম আন্তর্জাতিক বাজার
          </h2>
          <div className="mt-3 grid grid-cols-2 gap-2.5">
            <div className="flex flex-col gap-0.5 rounded-md border border-line-soft bg-surface-2/40 px-3 py-2.5">
              <span className="text-xs text-dim">আন্তর্জাতিক দর ({num(rate.karat ?? 0)}ক সমতুল্য)</span>
              <span className="text-base leading-tight font-bold tracking-tight text-ink tabular-nums md:text-lg">{formatTaka(worldVoriEquivalent(rate) ?? 0, lang)}</span>
              <span className="text-xs text-dim">প্রতি ভরি · গ্রামে {formatTaka(Math.round((worldVoriEquivalent(rate) ?? 0) / VORI_GRAMS), lang)}</span>
            </div>
            <div className="flex flex-col gap-0.5 rounded-md border border-line-soft bg-surface-2/40 px-3 py-2.5">
              <span className="text-xs text-dim">বাজুস রেট, উপরে বেশি</span>
              <span className="text-base leading-tight font-bold tracking-tight text-ink tabular-nums md:text-lg">+{num(premiumOverWorld(rate) ?? 0)}%</span>
              <span className="text-xs text-dim">শুল্ক-ভ্যাট-আমদানি খরচের পরে</span>
            </div>
          </div>
          <p className="mt-3 text-[12.5px] leading-relaxed text-dim">
            আন্তর্জাতিক দর {usd(WORLD.usdPerOz, lang)}/আউন্স ({usd(WORLD.bdtPerUsd, lang)} প্রতি ডলার) — খাঁটি সোনা {formatTaka(worldPerGramPure, lang)}/গ্রাম। এর সাথে আমদানি শুল্ক, ভ্যাট আর রিফাইনিং খরচ যোগ হয়ে বাজুসের ঘোষণা হয়; কেনাবেচা সেই রেটেই হয়।
          </p>
        </div>
      )}

      {rate.kind === "gold" && (
        <div className="rounded-lg border border-line-soft bg-surface p-4 md:p-5">
          <h2 className="flex items-center gap-2 text-[15px] font-bold text-ink">
            <span className="flex size-8 items-center justify-center rounded-full bg-gold-soft text-gold-text">
              <Recycle size={16} aria-hidden="true" />
            </span>
            পুরনো গহনা বিক্রির দাম
            <span className="rounded-xs bg-accent-soft px-1.5 py-0.5 text-[10px] font-bold text-accent">নমুনা</span>
          </h2>
          <div className="mt-3 grid grid-cols-2 gap-2.5">
            <div className="flex flex-col gap-0.5 rounded-md border border-line-soft bg-surface-2/40 px-3 py-2.5">
              <span className="text-xs text-dim">প্রতি ভরি বিক্রি (আনুমানিক)</span>
              <span className="text-base leading-tight font-bold tracking-tight text-ink tabular-nums md:text-lg">{formatTaka(oldGoldValue(rate.vori), lang)}</span>
              <span className="text-xs text-dim">রেট থেকে ~{num(Math.round(OLD_GOLD_CUT * 100))}% কম</span>
            </div>
            <div className="flex flex-col gap-0.5 rounded-md border border-line-soft bg-surface-2/40 px-3 py-2.5">
              <span className="text-xs text-dim">কাটার হার</span>
              <span className="text-base leading-tight font-bold tracking-tight text-ink md:text-lg">দোকানভেদে আলাদা</span>
              <span className="text-xs text-dim">ঘোষিত হার পেলে দোকান-প্রতি দেখাব</span>
            </div>
          </div>
          <p className="mt-3 text-[12.5px] leading-relaxed text-dim">
            দোকান পুরনো গহনা কেনে ওই দিনের রেটের চেয়ে কিছু কমে; হারটা কেউ কেউ ঘোষণা করে, কেউ করে না। অনুমোদন পেলে প্রতিটা দোকানের হার যাচাই করে আলাদা করে দেখানো হবে।
          </p>
        </div>
      )}

      <div className="rounded-lg border border-line-soft bg-surface p-4 md:p-5">
        <h2 className="flex items-center gap-2 text-[15px] font-bold text-ink">
          <span className="flex size-8 items-center justify-center rounded-full bg-brand-soft text-brand-text">
            <Landmark size={16} aria-hidden="true" />
          </span>
          রেটের উৎস
        </h2>
        <div className="mt-3 flex flex-wrap items-center gap-3 rounded-md border border-line-soft bg-surface-2/40 px-3 py-2.5">
          <SellerLogo seller={BAJUS} size={36} />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[14px] font-bold text-ink">বাজুস — বাংলাদেশ জুয়েলার্স সমিতি</span>
              <VerifiedBadge verified lang={lang} />
              <span className="rounded-xs bg-ok-soft px-1.5 py-0.5 text-[11px] font-bold text-ok">অফিসিয়াল ঘোষণা</span>
            </div>
            <span className="text-[12px] leading-snug text-dim">
              জাতীয় সমিতি — ঘোষিত সর্বোচ্চ খুচরা মূল্য · শেষ ঘোষণা {UPDATED_LABEL}
            </span>
            <FreshnessChip checkedAt={CHECKED_AT} compact />
          </div>
          <a
            href={NOTICE_SOURCE ?? BAJUS.website ?? "https://bajus.org"}
            target="_blank"
            rel="noopener noreferrer"
            className="flex h-9 shrink-0 items-center gap-1.5 rounded-md border border-line bg-surface px-3 text-[13px] font-semibold text-brand-text hover:border-dim"
          >
            ঘোষণা দেখুন
            <ExternalLink size={14} aria-hidden="true" />
          </a>
        </div>
        <p className="mt-3 text-[12.5px] leading-relaxed text-dim">
          দোকানের গাজ খরচ আর আসল গহনা পরে যোগ হবে — তখন এখানেই দোকান-তুলনা বসবে।
        </p>
      </div>

      <Panel title="গত ৭ দিনের রেট">
        <div className="px-5 py-4">
          <PriceChart history={history} offers={offers} />
        </div>
      </Panel>

      <Panel title="রেট সম্পর্কে জানা দরকার">
        <dl className="flex flex-col divide-y divide-line-soft px-5 py-1">
          {facts.map(([Icon, key, value]) => (
            <div key={key} className="flex flex-col gap-1.5 py-3 sm:flex-row sm:gap-4">
              <dt className="flex w-44 shrink-0 items-center gap-2 text-[13px] font-semibold text-dim">
                <span className="flex size-7 shrink-0 items-center justify-center rounded-md bg-surface-2 text-brand-text">
                  <Icon size={14} aria-hidden="true" />
                </span>
                {key}
              </dt>
              <dd className="min-w-0 pt-1 text-[13.5px] leading-relaxed text-ink sm:pt-1.5">{value}</dd>
            </div>
          ))}
        </dl>
      </Panel>
    </div>
  );
}
