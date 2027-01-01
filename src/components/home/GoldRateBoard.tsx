import { ChevronRight, Coins, Gem, TrendingDown, TrendingUp } from "lucide-react";
import Link from "@/components/ui/Link";
import { BAJUS, perGram, rateById } from "@/app/(site)/sona-rupa/rates";
import { FreshnessChip } from "@/app/(site)/sona-rupa/Freshness";
import { SellerLogo } from "@/components/seller/SellerLogo";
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
    <section className="relative flex flex-col gap-3.5 overflow-hidden rounded-md border border-gold/40 border-t-2 border-t-gold bg-gradient-to-br from-gold-soft via-accent-soft/75 to-surface p-3.5 shadow-lift sm:p-4 md:p-5">
      <Gem aria-hidden="true" className="pointer-events-none absolute -right-5 -bottom-6 z-0 size-32 text-gold/12" />

      <div className="relative z-10 flex items-center justify-between gap-3 border-b border-gold/25 pb-2.5">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-gold text-gold-ink shadow-soft">
            <Gem size={20} strokeWidth={2.2} aria-hidden="true" />
          </span>
          <div className="flex min-w-0 flex-col gap-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="inline-flex w-fit items-center gap-1.5 rounded-xs bg-surface/95 px-1.5 py-0.5 text-[11px] leading-none font-bold text-gold-text ring-1 ring-gold/30">
                <SellerLogo seller={BAJUS} size={14} loading="eager" />
                বাজুস ঘোষিত
              </span>
              <FreshnessChip compact />
            </div>
            <h2 className="truncate text-[16.5px] leading-snug font-bold text-ink sm:text-[19px]">
              আজকের সোনা-রূপার দাম
            </h2>
          </div>
        </div>

        <Link
          href="/sona-rupa/"
          className="inline-flex h-8 shrink-0 items-center gap-0.5 rounded-md border-[1.5px] border-gold/75 bg-surface px-2.5 text-[12px] font-bold whitespace-nowrap text-gold-text shadow-soft transition-colors hover:border-gold hover:bg-gold-soft sm:h-9 sm:gap-1 sm:px-3.5 sm:text-[13px]"
        >
          সব দেখুন
          <ChevronRight size={14} className="sm:size-[15px]" aria-hidden="true" />
        </Link>
      </div>

      <div className="relative z-10 grid grid-cols-2 gap-2 sm:gap-2.5 md:grid-cols-4">
        {cells.map((rate, i) => (
          <Link
            key={rate.id}
            href={`/sona-rupa/?type=${rate.id}`}
            className={`group flex min-w-0 flex-col gap-1 rounded-sm border px-3.5 py-3 shadow-soft transition-[border-color,box-shadow,transform] duration-150 hover:-translate-y-px hover:shadow-lift ${
              i === 0
                ? "border-gold bg-gradient-to-br from-gold-soft/60 via-surface to-surface ring-1 ring-gold/35"
                : "border-gold/25 bg-surface hover:border-gold/60"
            }`}
          >
            <div className="flex w-full items-center justify-between gap-1.5">
              <span className="flex min-w-0 items-center gap-1.5 text-[11.5px] leading-snug font-semibold text-dim">
                <span className={`size-2 shrink-0 rounded-full ${KARAT_DOT[rate.id]}`} aria-hidden="true" />
                <span className="truncate">{rate.short}</span>
              </span>
              <ChevronRight
                size={14}
                aria-hidden="true"
                className="shrink-0 text-dim/70 transition-[transform,color] group-hover:translate-x-0.5 group-hover:text-gold-text"
              />
            </div>

            <div className="flex flex-wrap items-baseline gap-x-1">
              <span className="text-[18px] leading-tight font-bold tracking-tight text-ink tabular-nums transition-colors group-hover:text-gold-text sm:text-[20px]">
                {formatTaka(rate.vori, lang)}
              </span>
              <span className="text-[11px] font-medium text-dim">/ ভরি</span>
            </div>

            <div className="mt-auto flex flex-wrap items-center justify-between gap-1.5 pt-0.5">
              <span className="text-[11px] font-medium text-dim tabular-nums">
                গ্রাম {formatTaka(perGram(rate.vori), lang)}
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
        ))}
      </div>

      <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 rounded-sm border border-gold/25 bg-surface px-3.5 py-2.5 text-[12px]">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 font-bold text-ink">
            <Coins size={14} className="text-dim" aria-hidden="true" />
            রূপা
            <span className="text-[11px] font-medium text-dim">(প্রতি ভরি)</span>
          </span>
          <Link
            href="/sona-rupa/?type=rupa-22-karet"
            className="inline-flex items-center gap-1.5 rounded-sm border border-line bg-surface-2 px-2 py-0.5 font-medium text-dim transition-colors hover:border-brand/50 hover:text-brand-text"
          >
            ২২ক <strong className="font-bold text-ink tabular-nums">{formatTaka(silverHeavy.vori, lang)}</strong>
          </Link>
          <Link
            href="/sona-rupa/?type=rupa-21-karet"
            className="inline-flex items-center gap-1.5 rounded-sm border border-line bg-surface-2 px-2 py-0.5 font-medium text-dim transition-colors hover:border-brand/50 hover:text-brand-text"
          >
            ২১ক <strong className="font-bold text-ink tabular-nums">{formatTaka(silverPlain.vori, lang)}</strong>
          </Link>
        </div>
        <span className="hidden text-[11px] font-medium text-dim sm:inline">
          বাজুসের সর্বশেষ ঘোষিত দর
        </span>
      </div>
    </section>
  );
}
