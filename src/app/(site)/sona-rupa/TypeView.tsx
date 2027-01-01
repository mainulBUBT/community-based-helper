"use client";

import { CalendarClock, ChevronLeft, Coins, ExternalLink, Gem, Globe, Landmark, ReceiptText, Recycle, Scale, ShieldCheck, TrendingDown, TrendingUp, type LucideIcon } from "lucide-react";
import Link from "@/components/ui/Link";
import { useMemo } from "react";
import { PriceChart } from "@/components/product/PriceChart";
import { Panel } from "@/components/ui/Panel";
import { SellerLogo } from "@/components/seller/SellerLogo";
import { VerifiedBadge } from "@/components/seller/VerifiedBadge";
import { useI18n } from "@/hooks/useI18n";
import { BAJUS, NOTICE_SOURCE, OLD_GOLD_CUT, RATES, UPDATED_LABEL, VORI_GRAMS, historyFor, offerFor, oldGoldValue, perAna, perRati, premiumOverWorld, rateById, worldPerGramPure, worldVoriEquivalent, WORLD } from "./rates";
import { FreshnessChip } from "./Freshness";
import { formatTaka } from "@/utils/format";

const usd = (n: number, lang: "bn" | "en") => `$${n.toLocaleString(lang === "bn" ? "bn-BD" : "en-US")}`;

export function TypeView({ id }: { id: string }) {
  const { lang, num } = useI18n();
  const rate = rateById(id);
  const isGold = rate.kind === "gold";

  const offers = useMemo(() => [offerFor(rate)], [rate]);
  const history = useMemo(() => historyFor(rate), [rate]);

  const facts: [LucideIcon, string, string][] = [
    [Landmark, "কারা ঠিক করে", "বাংলাদেশ জুয়েলার্স সমিতি (বাজুস) — দেশের সব দোকান এই রেটই মানে"],
    [ReceiptText, "রেটটায় কী ধরা", "ধাতুর সর্বোচ্চ খুচরা মূল্য; গহনার নকশা বা গাজ খরচ আলাদা যোগ হয়"],
    [Scale, "একক", "১ ভরি = ১৬ আনা = ৯৬ রতি ≈ ১১.৬৬৪ গ্রাম"],
    [CalendarClock, "কবে বদলায়", "বাজুস নতুন দাম ঘোষণা করলেই হালনাগাদ হয়"],
    [ShieldCheck, "দোকানে কেনার সময়", "রসিদ নিন আর হলমার্ক যাচাই করুন; ভাঙার দাম দোকানভেদে আলাদা হয়"],
  ];

  return (
    <div className="flex flex-1 flex-col gap-4 pb-20 md:gap-5">
      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-[12.5px] text-dim">
        <Link href="/sona-rupa/" className="inline-flex items-center gap-1 font-semibold text-brand-text hover:underline">
          <ChevronLeft size={14} aria-hidden="true" />
          সোনা-রূপা
        </Link>
        <span aria-hidden="true">/</span>
        <span className="truncate font-medium text-ink">{rate.short}</span>
      </nav>

      <div className="no-scrollbar -mx-4 flex flex-nowrap gap-1.5 overflow-x-auto px-4 pb-0.5 md:mx-0 md:px-0">
        {RATES.map((r) => {
          const active = r.id === rate.id;
          return (
            <Link
              key={r.id}
              href={`/sona-rupa/?type=${r.id}`}
              className={`inline-flex h-9 shrink-0 items-center gap-1.5 rounded-md border px-3 text-[12.5px] font-semibold whitespace-nowrap transition-colors ${
                active
                  ? r.kind === "gold"
                    ? "border-gold bg-gold-soft text-gold-text ring-1 ring-gold/30"
                    : "border-brand/40 bg-brand-soft text-brand-text ring-1 ring-brand/20"
                  : "border-line bg-surface text-dim hover:border-dim hover:text-ink"
              }`}
            >
              {r.kind === "gold" ? <Gem size={13} aria-hidden="true" /> : <Coins size={13} aria-hidden="true" />}
              {r.short}
            </Link>
          );
        })}
      </div>

      <section
        className={`relative overflow-hidden rounded-md border border-t-2 p-4 shadow-lift sm:p-5 md:p-6 ${
          isGold
            ? "border-gold/40 border-t-gold bg-gradient-to-br from-gold-soft/80 via-accent-soft/45 to-surface"
            : "border-line border-t-brand bg-gradient-to-br from-brand-soft/65 via-surface to-surface"
        }`}
      >
        <Gem
          aria-hidden="true"
          className={`pointer-events-none absolute -top-4 -right-4 size-28 ${isGold ? "text-gold/12" : "text-brand/10"}`}
        />

        <div className="relative z-10 flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <span
                className={`inline-flex w-fit items-center gap-1.5 rounded-xs bg-surface/95 px-2 py-0.5 text-[11px] leading-none font-bold ring-1 ${
                  isGold ? "text-gold-text ring-gold/30" : "text-brand-text ring-brand/25"
                }`}
              >
                <SellerLogo seller={BAJUS} size={14} />
                বাজুস ঘোষিত
              </span>
              <FreshnessChip compact />
            </div>
            <h1 className="text-[21px] leading-snug font-bold tracking-tight text-ink sm:text-[26px]">
              {rate.name}
            </h1>
          </div>

          <div className="flex flex-col gap-2 border-y border-line-soft/80 py-4">
            <span className="text-[12.5px] font-semibold text-dim">আজকের ঘোষিত রেট</span>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
              <div className="flex items-baseline gap-1.5">
                <span className="text-[28px] leading-none font-bold tracking-tight text-ink tabular-nums sm:text-[32px]">
                  {formatTaka(rate.vori, lang)}
                </span>
                <span className="text-[13px] font-medium text-dim">/ ভরি</span>
              </div>
              {rate.change != null && rate.change !== 0 && (
                <span
                  className={`inline-flex items-center gap-1 rounded-xs px-2 py-1 text-[12px] leading-none font-bold tabular-nums ${
                    rate.change > 0
                      ? "bg-sale-soft text-sale ring-1 ring-sale/25"
                      : "bg-accent-soft text-accent ring-1 ring-accent/25"
                  }`}
                >
                  {rate.change > 0 ? <TrendingDown size={13} aria-hidden="true" /> : <TrendingUp size={13} aria-hidden="true" />}
                  {formatTaka(Math.abs(rate.change), lang)} {rate.change > 0 ? "কম" : "বেশি"}
                </span>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 pt-0.5 text-[13px]">
              <SellerLogo seller={BAJUS} size={20} />
              <span className="font-semibold text-ink">বাজুস — জাতীয় ঘোষিত রেট</span>
              <VerifiedBadge verified lang={lang} />
              <span className="rounded-xs bg-ok-soft px-1.5 py-0.5 text-[11px] leading-none font-bold text-ok">
                অফিসিয়াল
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-2.5 min-[380px]:grid-cols-3">
            {[
              { label: "প্রতি গ্রাম", value: rate.gram },
              { label: "প্রতি আনা", value: perAna(rate.vori) },
              { label: "প্রতি রতি", value: perRati(rate.vori) },
            ].map(({ label, value }) => (
              <div
                key={label}
                className="flex flex-col gap-0.5 rounded-sm border border-line bg-surface px-3.5 py-2.5 shadow-soft"
              >
                <span className="text-[11.5px] font-medium text-dim">{label}</span>
                <span className="text-[16px] leading-tight font-bold tracking-tight text-ink tabular-nums sm:text-[17px]">
                  {formatTaka(value, lang)}
                </span>
              </div>
            ))}
          </div>

          <span className="text-[12.5px] leading-relaxed text-dim">
            ১ ভরি = ১৬ আনা = ৯৬ রতি ≈ ১১.৬৬৪ গ্রাম · দোকানে নকশা বা গাজ খরচ আলাদা যোগ হয়
          </span>
        </div>
      </section>

      {isGold && (
        <div className="grid gap-4 lg:grid-cols-2">
          {rate.karat != null && (
            <section className="flex flex-col gap-3 rounded-md bg-surface p-4 shadow-sm ring-1 ring-line-soft sm:p-5">
              <h2 className="flex items-center gap-2 text-[15.5px] font-bold text-ink">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-brand-soft text-brand-text">
                  <Globe size={16} aria-hidden="true" />
                </span>
                বাংলাদেশ বনাম আন্তর্জাতিক বাজার
              </h2>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <div className="flex flex-col gap-0.5 rounded-sm border border-line-soft bg-surface-2 px-3 py-2.5">
                  <span className="text-[11.5px] font-medium text-dim">আন্তর্জাতিক দর ({num(rate.karat ?? 0)}ক সমতুল্য)</span>
                  <span className="text-[17px] leading-tight font-bold tracking-tight text-ink tabular-nums sm:text-lg">
                    {formatTaka(worldVoriEquivalent(rate) ?? 0, lang)}
                  </span>
                  <span className="text-[11.5px] text-dim">প্রতি ভরি · গ্রামে {formatTaka(Math.round((worldVoriEquivalent(rate) ?? 0) / VORI_GRAMS), lang)}</span>
                </div>
                <div className="flex flex-col gap-0.5 rounded-sm border border-line-soft bg-surface-2 px-3 py-2.5">
                  <span className="text-[11.5px] font-medium text-dim">বাজুস রেট, উপরে বেশি</span>
                  <span className="text-[17px] leading-tight font-bold tracking-tight text-ink tabular-nums sm:text-lg">
                    +{num(premiumOverWorld(rate) ?? 0)}%
                  </span>
                  <span className="text-[11.5px] text-dim">শুল্ক-ভ্যাট-আমদানি খরচের পরে</span>
                </div>
              </div>
              <p className="mt-auto text-[12.5px] leading-relaxed text-dim">
                আন্তর্জাতিক দর {usd(WORLD.usdPerOz, lang)}/আউন্স ({usd(WORLD.bdtPerUsd, lang)} প্রতি ডলার) — খাঁটি সোনা {formatTaka(worldPerGramPure, lang)}/গ্রাম। এর সাথে আমদানি শুল্ক, ভ্যাট আর রিফাইনিং খরচ যোগ হয়ে বাজুসের ঘোষণা হয়; কেনাবেচা সেই রেটেই হয়।
              </p>
            </section>
          )}

          <section className="flex flex-col gap-3 rounded-md bg-surface p-4 shadow-sm ring-1 ring-line-soft sm:p-5">
            <h2 className="flex flex-wrap items-center gap-2 text-[15.5px] font-bold text-ink">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-gold-soft text-gold-text">
                <Recycle size={16} aria-hidden="true" />
              </span>
              পুরনো গহনা বিক্রির দাম
              <span className="rounded-xs bg-accent-soft px-1.5 py-0.5 text-[11px] leading-none font-bold text-accent ring-1 ring-accent/25">
                নমুনা
              </span>
            </h2>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <div className="flex flex-col gap-0.5 rounded-sm border border-line-soft bg-surface-2 px-3 py-2.5">
                <span className="text-[11.5px] font-medium text-dim">প্রতি ভরি বিক্রি (আনুমানিক)</span>
                <span className="text-[17px] leading-tight font-bold tracking-tight text-ink tabular-nums sm:text-lg">
                  {formatTaka(oldGoldValue(rate.vori), lang)}
                </span>
                <span className="text-[11.5px] text-dim">রেট থেকে ~{num(Math.round(OLD_GOLD_CUT * 100))}% কম</span>
              </div>
              <div className="flex flex-col gap-0.5 rounded-sm border border-line-soft bg-surface-2 px-3 py-2.5">
                <span className="text-[11.5px] font-medium text-dim">কাটার হার</span>
                <span className="text-[17px] leading-tight font-bold tracking-tight text-ink sm:text-lg">
                  দোকানভেদে আলাদা
                </span>
                <span className="text-[11.5px] text-dim">ঘোষিত হার পেলে দোকান-প্রতি দেখাব</span>
              </div>
            </div>
            <p className="mt-auto text-[12.5px] leading-relaxed text-dim">
              দোকান পুরনো গহনা কেনে ওই দিনের রেটের চেয়ে কিছু কমে; হারটা কেউ কেউ ঘোষণা করে, কেউ করে না। অনুমোদন পেলে প্রতিটা দোকানের হার যাচাই করে আলাদা করে দেখানো হবে।
            </p>
          </section>
        </div>
      )}

      <section className="flex flex-col gap-3 rounded-md bg-surface p-4 shadow-sm ring-1 ring-line-soft sm:p-5">
        <h2 className="flex items-center gap-2 text-[15.5px] font-bold text-ink">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-brand-soft text-brand-text">
            <Landmark size={16} aria-hidden="true" />
          </span>
          রেটের উৎস
        </h2>
        <div className="flex flex-col gap-3 rounded-sm border border-line-soft bg-surface-2 p-3 sm:flex-row sm:items-center">
          <div className="flex min-w-0 flex-1 items-start gap-3 sm:items-center">
            <SellerLogo seller={BAJUS} size={36} />
            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[14px] font-bold text-ink">বাজুস — বাংলাদেশ জুয়েলার্স সমিতি</span>
                <VerifiedBadge verified lang={lang} />
                <span className="rounded-xs bg-ok-soft px-1.5 py-0.5 text-[11px] leading-none font-bold text-ok">
                  অফিসিয়াল ঘোষণা
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2 text-[12px] leading-snug text-dim">
                <span>জাতীয় সমিতি · শেষ ঘোষণা {UPDATED_LABEL}</span>
                <FreshnessChip compact />
              </div>
            </div>
          </div>
          <a
            href={NOTICE_SOURCE ?? BAJUS.website ?? "https://bajus.org"}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-9 w-full shrink-0 items-center justify-center gap-1.5 rounded-md border border-brand/25 bg-surface px-3.5 text-[13px] font-semibold text-brand-text transition-colors hover:border-brand hover:bg-brand-soft sm:w-auto"
          >
            ঘোষণা দেখুন
            <ExternalLink size={14} aria-hidden="true" />
          </a>
        </div>
        <p className="text-[12.5px] leading-relaxed text-dim">
          দোকানের গাজ খরচ আর আসল গহনা পরে যোগ হবে — তখন এখানেই দোকান-তুলনা বসবে।
        </p>
      </section>

      <Panel title="গত ৭ দিনের রেট">
        <div className="px-4 py-4 sm:px-5">
          <PriceChart history={history} offers={offers} />
        </div>
      </Panel>

      <Panel title="রেট সম্পর্কে জানা দরকার">
        <dl className="flex flex-col divide-y divide-line-soft px-4 py-1 sm:px-5">
          {facts.map(([Icon, key, value]) => (
            <div key={key} className="flex flex-col gap-1.5 py-3 sm:flex-row sm:items-start sm:gap-4">
              <dt className="flex shrink-0 items-center gap-2 text-[13px] font-semibold text-dim sm:w-44">
                <span className="flex size-7 shrink-0 items-center justify-center rounded-md bg-surface-2 text-brand-text">
                  <Icon size={14} aria-hidden="true" />
                </span>
                {key}
              </dt>
              <dd className="min-w-0 pt-0.5 text-[13.5px] leading-relaxed text-ink sm:pt-1">{value}</dd>
            </div>
          ))}
        </dl>
      </Panel>
    </div>
  );
}
