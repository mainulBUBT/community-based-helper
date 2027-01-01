"use client";

import { ChevronRight, Coins, Gem, Landmark, TrendingDown, TrendingUp } from "lucide-react";
import Link from "@/components/ui/Link";
import { SellerLogo } from "@/components/seller/SellerLogo";
import { useI18n } from "@/hooks/useI18n";
import { BAJUS, RATES, UPDATED_LABEL, type MetalRate } from "./rates";
import { FreshnessChip } from "./Freshness";
import { formatTaka } from "@/utils/format";

const KARAT_DOT: Record<string, string> = {
  "sonar-22-karet": "bg-gold",
  "sonar-21-karet": "bg-brand",
  "sonar-18-karet": "bg-verified",
  "sonar-procholito": "bg-accent",
  "rupa-22-karet": "bg-dim",
  "rupa-21-karet": "bg-brand",
  "rupa-18-karet": "bg-verified",
  "rupa-procholito": "bg-accent",
};

function RateTile({ rate, isTop, lang }: { rate: MetalRate; isTop: boolean; lang: "bn" | "en" }) {
  const isGold = rate.kind === "gold";
  return (
    <Link
      href={`/sona-rupa/?type=${rate.id}`}
      className={`group flex min-w-0 flex-col gap-1.5 rounded-sm border px-3.5 py-3 shadow-soft transition-[border-color,box-shadow,transform] duration-150 hover:-translate-y-px hover:shadow-lift ${
        isGold
          ? isTop
            ? "border-gold bg-gradient-to-br from-gold-soft/60 via-surface to-surface ring-1 ring-gold/35"
            : "border-gold/30 bg-surface hover:border-gold/65"
          : isTop
            ? "border-brand/40 bg-gradient-to-br from-brand-soft/50 via-surface to-surface ring-1 ring-brand/20"
            : "border-line bg-surface hover:border-brand/45"
      }`}
    >
      <div className="flex w-full items-center justify-between gap-2">
        <span className="flex min-w-0 items-center gap-1.5 text-[12px] leading-snug font-semibold text-dim">
          <span className={`size-2 shrink-0 rounded-full ${KARAT_DOT[rate.id] ?? "bg-dim"}`} aria-hidden="true" />
          <span className="truncate">{rate.name}</span>
        </span>
        <ChevronRight
          size={15}
          aria-hidden="true"
          className={`shrink-0 text-dim/70 transition-[transform,color] group-hover:translate-x-0.5 ${isGold ? "group-hover:text-gold-text" : "group-hover:text-brand-text"}`}
        />
      </div>

      <div className="flex flex-wrap items-baseline gap-x-1.5">
        <span
          className={`text-[20px] leading-tight font-bold tracking-tight text-ink tabular-nums transition-colors sm:text-[22px] ${
            isGold ? "group-hover:text-gold-text" : "group-hover:text-brand-text"
          }`}
        >
          {formatTaka(rate.vori, lang)}
        </span>
        <span className="text-[11.5px] font-medium text-dim">/ ভরি</span>
      </div>

      <div className="mt-auto flex flex-wrap items-center justify-between gap-1.5 pt-0.5">
        <span className="text-[11.5px] font-medium text-dim tabular-nums">
          গ্রাম {formatTaka(rate.gram, lang)}
        </span>
        {rate.change != null && rate.change !== 0 && (
          <span
            className={`inline-flex items-center gap-0.5 rounded-xs px-1.5 py-0.5 text-[11px] leading-none font-bold tabular-nums ${
              rate.change > 0
                ? "bg-sale-soft text-sale ring-1 ring-sale/25"
                : "bg-accent-soft text-accent ring-1 ring-accent/25"
            }`}
          >
            {rate.change > 0 ? <TrendingDown size={11} aria-hidden="true" /> : <TrendingUp size={11} aria-hidden="true" />}
            {formatTaka(Math.abs(rate.change), lang)}
          </span>
        )}
      </div>
    </Link>
  );
}

export function RateListView() {
  const { lang, num } = useI18n();
  const goldRates = RATES.filter((r) => r.kind === "gold");
  const silverRates = RATES.filter((r) => r.kind === "silver");

  return (
    <div className="flex flex-1 flex-col gap-4 pb-20 md:gap-5">
      <section className="relative flex flex-col gap-3 overflow-hidden rounded-md border border-gold/40 border-t-2 border-t-gold bg-gradient-to-br from-gold-soft via-accent-soft/75 to-surface p-4 shadow-lift sm:p-5 md:p-6">
        <Gem aria-hidden="true" className="pointer-events-none absolute -right-5 -bottom-6 z-0 size-36 text-gold/12" />
        <div className="relative z-10 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex min-w-0 items-start gap-3">
            <span className="mt-0.5 flex size-11 shrink-0 items-center justify-center rounded-md bg-gold text-gold-ink shadow-soft">
              <Gem size={21} strokeWidth={2.2} aria-hidden="true" />
            </span>
            <div className="flex min-w-0 flex-col gap-1.5">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="inline-flex w-fit items-center gap-1.5 rounded-xs bg-surface/95 px-2 py-0.5 text-[11px] leading-none font-bold text-gold-text ring-1 ring-gold/30">
                  <SellerLogo seller={BAJUS} size={14} />
                  বাজুস ঘোষিত
                </span>
                <FreshnessChip />
              </div>
              <h1 className="text-xl leading-snug font-bold tracking-tight text-ink sm:text-2xl">
                আজকের সোনা-রূপার দাম
              </h1>
              <p className="max-w-[60ch] text-[13px] leading-relaxed text-dim sm:text-[13.5px]">
                বাংলাদেশ জুয়েলার্স সমিতি (বাজুস)-এর ঘোষিত সর্বোচ্চ খুচরা মূল্য। দোকানে নকশা বা গাজ খরচ আলাদা যোগ হয়।
              </p>
            </div>
          </div>

          <span className="inline-flex w-fit shrink-0 items-center rounded-sm border border-gold/35 bg-surface px-2.5 py-1 text-[11.5px] font-semibold text-dim">
            শেষ ঘোষণা: <strong className="ms-1 font-bold text-ink">{UPDATED_LABEL}</strong>
          </span>
        </div>
      </section>

      <section className="flex flex-col gap-3 rounded-md bg-surface p-3.5 shadow-sm ring-1 ring-line-soft sm:p-4 md:p-5">
        <div className="flex items-center justify-between gap-3 border-b border-line-soft/70 pb-2.5">
          <h2 className="flex items-center gap-2 text-[17px] font-bold text-ink sm:text-[19px]">
            <span className="flex size-8 items-center justify-center rounded-md bg-gold-soft text-gold-text">
              <Gem size={16} aria-hidden="true" />
            </span>
            সোনার দাম
          </h2>
          <span className="text-[11.5px] font-semibold text-dim">প্রতি ভরি ও গ্রাম</span>
        </div>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
          {goldRates.map((rate, i) => (
            <RateTile key={rate.id} rate={rate} isTop={i === 0} lang={lang} />
          ))}
        </div>
      </section>

      <section className="flex flex-col gap-3 rounded-md bg-surface p-3.5 shadow-sm ring-1 ring-line-soft sm:p-4 md:p-5">
        <div className="flex items-center justify-between gap-3 border-b border-line-soft/70 pb-2.5">
          <h2 className="flex items-center gap-2 text-[17px] font-bold text-ink sm:text-[19px]">
            <span className="flex size-8 items-center justify-center rounded-md bg-brand-soft text-brand-text">
              <Coins size={16} aria-hidden="true" />
            </span>
            রূপার দাম
          </h2>
          <span className="text-[11.5px] font-semibold text-dim">প্রতি ভরি ও গ্রাম</span>
        </div>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
          {silverRates.map((rate, i) => (
            <RateTile key={rate.id} rate={rate} isTop={i === 0} lang={lang} />
          ))}
        </div>
      </section>

      <p className="flex items-start gap-2.5 rounded-md border border-gold/30 bg-gold-soft px-3.5 py-2.5 text-[13px] leading-relaxed text-gold-text">
        <Landmark size={15} className="mt-0.5 shrink-0" aria-hidden="true" />
        বাজুস নতুন ঘোষণা দিলে রেট হালনাগাদ হয়। যেকোনো ধরন খুললে আগের দিনের গ্রাফ ও আন্তর্জাতিক বাজারের তুলনা দেখা যাবে।
      </p>

      <span className="text-[12px] font-medium text-dim">
        {num(RATES.length)}টা ধরন · উৎস bajus.org
      </span>
    </div>
  );
}
