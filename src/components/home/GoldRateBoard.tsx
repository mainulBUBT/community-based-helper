import { ChevronRight, Coins, Gem, Landmark, TrendingDown, TrendingUp } from "lucide-react";
import Link from "next/link";
import { CHECKED_AT, rateById } from "@/app/(site)/sona-rupa/rates";
import { FreshnessChip } from "@/app/(site)/sona-rupa/Freshness";
import type { Lang } from "@/lib/preferences";
import { formatTaka } from "@/utils/format";

const KARAT_DOT: Record<string, string> = {
  "sonar-22-karet": "bg-gold",
  "sonar-21-karet": "bg-brand",
  "sonar-18-karet": "bg-verified",
  "sonar-procholito": "bg-accent",
};

export function GoldRateBoard({ lang }: { lang: Lang }) {
  const cells = ["sonar-22-karet", "sonar-21-karet", "sonar-18-karet", "sonar-procholito"].map(rateById);
  const silverHeavy = rateById("rupa-22-karet");
  const silverPlain = rateById("rupa-21-karet");

  return (
    <div className="relative overflow-hidden rounded-xl border border-gold/30 bg-gradient-to-br from-gold-soft to-accent-soft shadow-md">
      <Gem aria-hidden="true" className="pointer-events-none absolute -right-4 -bottom-5 z-0 size-28 text-gold/15" />
      <div className="relative z-10 flex flex-wrap items-center gap-2 px-4 pt-3.5 pb-2 md:px-5">
        <span className="flex size-8 items-center justify-center rounded-full bg-gold text-gold-ink shadow-sm">
          <Gem size={16} aria-hidden="true" />
        </span>
        <span className="text-[15px] font-bold text-ink md:text-base">আজকের সোনা-রূপার দাম</span>
        <span className="flex items-center gap-1 rounded-xs bg-surface/70 px-1.5 py-0.5 text-[10px] font-bold text-gold-text">
          <Landmark size={11} aria-hidden="true" />
          বাজুস ঘোষিত
        </span>
        <span className="ml-auto flex items-center">
          <FreshnessChip checkedAt={CHECKED_AT} compact />
        </span>
      </div>
      <div className="relative z-10 grid grid-cols-2 gap-px bg-line-soft md:grid-cols-4">
        {cells.map((rate) => (
          <Link
            key={rate.id}
            href={`/sona-rupa/?type=${rate.id}`}
            className="flex min-w-0 flex-col items-start gap-0.5 bg-surface/55 px-4 py-3 transition-colors hover:bg-surface"
          >
            <span className="flex w-full items-start gap-1.5 text-[12px] leading-snug font-semibold text-dim">
              <span className={`mt-1.5 size-1.5 shrink-0 rounded-full ${KARAT_DOT[rate.id]}`} aria-hidden="true" />
              <span>{rate.short}</span>
            </span>
            <span className="text-[17px] leading-tight font-bold tracking-tight text-ink tabular-nums md:text-[19px]">{formatTaka(rate.vori, lang)}</span>
            <span className="text-[10.5px] text-faint">প্রতি ভরি</span>
            {rate.change != null && rate.change !== 0 && (
              <span className={`flex items-center gap-1 text-[11px] font-semibold ${rate.change > 0 ? "text-sale" : "text-accent"}`}>
                {rate.change > 0 ? <TrendingDown size={12} aria-hidden="true" /> : <TrendingUp size={12} aria-hidden="true" />}
                {formatTaka(Math.abs(rate.change), lang)}
              </span>
            )}
          </Link>
        ))}
      </div>
      <Link
        href="/sona-rupa/"
        className="relative z-10 flex items-center gap-1 border-t border-gold/25 px-4 py-2.5 text-[12.5px] font-semibold text-brand-text transition-colors hover:bg-surface/50 md:px-5"
      >
        <Coins size={14} aria-hidden="true" />
        রূপা (২২ক) {formatTaka(silverHeavy.vori, lang)} · রূপা (২১ক) {formatTaka(silverPlain.vori, lang)}
        <span className="ml-auto flex items-center gap-0.5">সব দেখুন <ChevronRight size={14} aria-hidden="true" /></span>
      </Link>
    </div>
  );
}
