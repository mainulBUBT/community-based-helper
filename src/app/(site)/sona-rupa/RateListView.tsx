"use client";

import { ChevronRight, Coins, Gem, Landmark, TrendingDown, TrendingUp } from "lucide-react";
import Link from "next/link";
import { useI18n } from "@/hooks/useI18n";
import { CHECKED_AT, RATES } from "./rates";
import { FreshnessChip } from "./Freshness";
import { formatTaka } from "@/utils/format";

export function RateListView() {
  const { lang, num } = useI18n();
  return (
    <div className="flex flex-1 flex-col gap-4 pb-20">
      <div className="flex items-start gap-3">
        <span className="mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-lg bg-gold text-gold-ink shadow-sm">
          <Gem size={19} aria-hidden="true" />
        </span>
        <div>
          <h1 className="text-xl font-bold tracking-tight text-ink md:text-2xl">আজকের সোনা-রূপার দাম</h1>
          <p className="mt-1 text-[13.5px] leading-relaxed text-dim">
            বাংলাদেশ জুয়েলার্স সমিতি (বাজুস)-এর ঘোষিত সর্বোচ্চ খুচরা মূল্য। দোকানে নকশা বা গাজ খরচ এর সাথে আলাদা যোগ হয়।
          </p>
          <div className="mt-1.5 flex items-center gap-2">
            <FreshnessChip checkedAt={CHECKED_AT} />
          </div>
        </div>
      </div>

      <div className="overflow-hidden rounded-lg border border-line-soft bg-surface shadow-sm">
        {RATES.map((rate, i) => (
          <Link
            key={rate.id}
            href={`/sona-rupa/?type=${rate.id}`}
            className={`group flex w-full items-center gap-3 px-4 py-3 transition-colors hover:bg-surface-2/50 ${i > 0 ? "border-t border-line-soft" : ""}`}
          >
            <span className={`flex size-9 shrink-0 items-center justify-center rounded-md ${rate.kind === "silver" ? "bg-surface-2 text-dim" : "bg-gold-soft text-gold-text"}`}>
              {rate.kind === "silver" ? <Coins size={17} aria-hidden="true" /> : <Gem size={17} aria-hidden="true" />}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[13.5px] leading-snug font-bold text-ink">{rate.short}</span>
              <span className="text-[11px] text-faint">বাজুস ঘোষিত · গ্রামে {formatTaka(rate.gram, lang)}</span>
            </span>
            <span className="shrink-0 text-right">
              <span className="block text-[15px] font-bold tracking-tight text-ink tabular-nums">{formatTaka(rate.vori, lang)}</span>
              <span className="text-[10.5px] text-faint">প্রতি ভরি</span>
            </span>
            {rate.change != null && rate.change !== 0 && (
              <span
                className={`flex shrink-0 items-center gap-1 rounded-xs px-1.5 py-0.5 text-[11px] font-bold ${rate.change > 0 ? "bg-sale-soft text-sale" : "bg-accent-soft text-accent"}`}
              >
                {rate.change > 0 ? <TrendingDown size={11} aria-hidden="true" /> : <TrendingUp size={11} aria-hidden="true" />}
                {formatTaka(Math.abs(rate.change), lang)}
              </span>
            )}
            <ChevronRight size={16} className="shrink-0 text-faint transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
          </Link>
        ))}
      </div>

      <p className="flex items-start gap-2.5 rounded-md border border-gold/30 bg-gold-soft px-3.5 py-2.5 text-[13px] leading-relaxed text-gold-text">
        <Landmark size={15} className="mt-0.5 shrink-0" aria-hidden="true" />
        রেট বদলায় বাজুস নতুন ঘোষণা দিলে। আমরা দিনে দুবার দেখি — নতুন দাম এলেই এখানে বসিয়ে দিই। কোনো রেট খুললে আগের দিনের গ্রাফও দেখা যাবে।
      </p>

      <span className="text-[11.5px] text-faint">
        {num(RATES.length)}টা ধরন · উৎস bajus.org
      </span>
    </div>
  );
}
