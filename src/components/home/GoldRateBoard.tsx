import { ArrowRight, ChevronRight, Coins, Gem, Landmark, TrendingDown, TrendingUp } from "lucide-react";
import Link from "next/link";
import { CHECKED_AT, rateById } from "@/app/(site)/sona-rupa/rates";
import { FreshnessChip } from "@/app/(site)/sona-rupa/Freshness";
import type { Lang } from "@/lib/preferences";
import { formatTaka } from "@/utils/format";
import { BlendedShelf } from "./BlendedShelf";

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
    <BlendedShelf
      tone="gold"
      header={
        <div className="flex flex-col gap-3.5 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
          <div className="flex min-w-0 items-start gap-3 sm:items-center">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-fest-sun text-fest-sun-ink shadow-soft sm:size-11">
              <Gem size={19} strokeWidth={2.3} className="sm:size-[21px]" aria-hidden="true" />
            </span>
            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <span className="inline-flex w-fit items-center gap-1.5 rounded-sm bg-fest-cream px-2 py-0.5 text-[10px] leading-none font-bold text-fest-gold sm:text-[11px]">
                <Landmark size={11} aria-hidden="true" />
                বাজুস ঘোষিত
              </span>
              <h2 className="text-base leading-snug font-bold tracking-tight text-fest-cream sm:text-lg md:text-[21px]">
                আজকের সোনা-রূপার দাম
              </h2>
              <p className="line-clamp-2 text-[11.5px] leading-snug text-white/90 sm:line-clamp-1 sm:text-xs md:text-[13px]">
                প্রতি ভরির সর্বশেষ দর · ২২ ক্যারেট থেকে দেশি পদ্ধতি
              </p>
            </div>
          </div>

          <div className="flex shrink-0 flex-wrap items-center justify-between gap-2.5 sm:flex-nowrap sm:justify-end md:gap-3.5">
            <FreshnessChip checkedAt={CHECKED_AT} compact />
            <Link
              href="/sona-rupa/"
              className="inline-flex h-9 w-full shrink-0 items-center justify-center gap-1.5 rounded-md bg-fest-sun px-3.5 text-xs font-bold whitespace-nowrap text-fest-sun-ink shadow-soft transition-transform duration-150 hover:-translate-y-px sm:w-auto sm:justify-start sm:px-4 md:text-[13px]"
            >
              <span>সব দেখুন</span>
              <ArrowRight size={14} aria-hidden="true" />
            </Link>
          </div>
        </div>
      }
    >
      <div className="grid grid-cols-2 gap-2 sm:gap-2.5 md:grid-cols-4">
        {cells.map((rate, idx) => {
          const isTop = idx === 0;
          return (
            <Link
              key={rate.id}
              href={`/sona-rupa/?type=${rate.id}`}
              className={`flex min-w-0 flex-col gap-1 rounded-md border px-3 py-2.5 shadow-soft transition-[border-color,box-shadow,transform] duration-150 hover:-translate-y-px hover:shadow-lift sm:px-3.5 sm:py-3 ${
                isTop
                  ? "border-fest-sun bg-fest-card-top ring-1 ring-fest-sun/60"
                  : "border-line bg-surface hover:border-fest-sun/70"
              }`}
            >
              <span className="flex w-full items-center gap-1.5 text-[11px] leading-snug font-semibold text-dim sm:text-[12px]">
                <span className={`size-1.5 shrink-0 rounded-full ${KARAT_DOT[rate.id]}`} aria-hidden="true" />
                <span className="truncate">{rate.short}</span>
              </span>
              <span className="text-[17px] leading-tight font-bold tracking-tight text-ink tabular-nums sm:text-[19px] md:text-[21px]">
                {formatTaka(rate.vori, lang)}
              </span>
              <div className="mt-auto flex flex-wrap items-center justify-between gap-x-2 gap-y-1 pt-0.5">
                <span className="text-[10.5px] text-faint sm:text-[11px]">প্রতি ভরি</span>
                {rate.change != null && rate.change !== 0 && (
                  <span
                    className={`inline-flex items-center gap-0.5 rounded-xs px-1.5 py-0.5 text-[10px] leading-none font-bold tabular-nums ${
                      rate.change > 0 ? "bg-sale-soft text-sale" : "bg-accent-soft text-accent"
                    }`}
                  >
                    {rate.change > 0 ? (
                      <TrendingDown size={11} aria-hidden="true" />
                    ) : (
                      <TrendingUp size={11} aria-hidden="true" />
                    )}
                    {formatTaka(Math.abs(rate.change), lang)}
                  </span>
                )}
              </div>
            </Link>
          );
        })}
      </div>

      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 rounded-md border border-line-soft bg-surface-2 px-3 py-2 sm:mt-3 sm:px-3.5">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] sm:text-[12.5px]">
          <span className="inline-flex items-center gap-1.5 font-semibold text-ink">
            <Coins size={14} className="text-dim" aria-hidden="true" />
            রূপা
          </span>
          <Link
            href="/sona-rupa/?type=rupa-22-karet"
            className="inline-flex items-center gap-1 text-dim transition-colors hover:text-brand-text"
          >
            <span>২২ক</span>
            <span className="font-bold text-ink tabular-nums">{formatTaka(silverHeavy.vori, lang)}</span>
          </Link>
          <span className="text-line" aria-hidden="true">·</span>
          <Link
            href="/sona-rupa/?type=rupa-21-karet"
            className="inline-flex items-center gap-1 text-dim transition-colors hover:text-brand-text"
          >
            <span>২১ক</span>
            <span className="font-bold text-ink tabular-nums">{formatTaka(silverPlain.vori, lang)}</span>
          </Link>
        </div>
        <Link
          href="/sona-rupa/"
          className="inline-flex items-center gap-0.5 text-[12px] font-semibold text-brand-text transition-colors hover:underline"
        >
          <span>সব ক্যারেট ও গ্রাফ</span>
          <ChevronRight size={14} aria-hidden="true" />
        </Link>
      </div>
    </BlendedShelf>
  );
}
