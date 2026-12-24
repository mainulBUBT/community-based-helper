import { ArrowRight, Megaphone, Store } from "lucide-react";
import Link from "next/link";
import { SubmitPriceButton } from "@/components/forms/SubmitPriceButton";
import { BlendedShelf } from "@/components/home/BlendedShelf";
import { BrandMarquee } from "@/components/home/BrandMarquee";
import { CategoryTiles } from "@/components/home/CategoryTiles";
import { DealsShelf } from "@/components/home/DealsShelf";
import { GoldRateBoard } from "@/components/home/GoldRateBoard";
import { RecentShelf } from "@/components/home/RecentShelf";
import { SpotlightShelf } from "@/components/home/SpotlightShelf";
import { PageBanner } from "@/components/layout/PageBanner";
import { CompareCard } from "@/components/product/CompareCard";
import { SellerCard } from "@/components/seller/SellerCard";
import { i18nFor } from "@/i18n/site";
import type { Lang } from "@/lib/preferences";
import type { HomeData } from "@/types/home";

export function HomeView({ initial, lang }: { initial: HomeData; lang: Lang }) {
  const i18n = i18nFor(lang);
  const { t, prefix } = i18n;
  const { settings, comparisons, tiles, totalModels, deals, spotlight, brands, brandCards, sellers } = initial;

  const heroTitle =
    (lang === "en" ? settings.heroTitleEn : settings.heroTitle) ||
    t.home.heroTitle;
  const heroSub =
    (lang === "en" ? settings.taglineEn : settings.tagline) ||
    t.home.heroSub;
  const heroEyebrow =
    (lang === "en" ? settings.heroEyebrowEn : settings.heroEyebrow) ||
    t.home.heroEyebrow;

  return (
    <div className="flex flex-col gap-4 md:gap-5">
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
        <section
          className="relative flex flex-col justify-between gap-5 overflow-hidden rounded-lg border border-fest-pine bg-fest-pine p-5 text-white shadow-hero md:p-7 lg:p-8"
          style={{
            backgroundImage:
              "linear-gradient(135deg, var(--color-fest-pine) 0%, var(--color-hero) 56%, var(--color-fest-night) 100%)",
          }}
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -right-24 size-72 rounded-full border-[38px] border-white/[0.04]"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-20 -left-16 size-52 rounded-full border-[28px] border-fest-sun/[0.07]"
          />
          <div className="relative flex flex-col gap-3.5">
            <span className="inline-flex w-fit items-center gap-1.5 rounded-sm bg-fest-cream px-2.5 py-1 text-[10.5px] leading-none font-bold text-fest-pine sm:text-[11px]">
              <span className="size-1.5 rounded-full bg-emerald-600" aria-hidden="true" />
              {heroEyebrow}
            </span>
            <h1 className="max-w-xl text-2xl leading-[1.2] font-bold tracking-tight text-fest-cream sm:text-3xl md:text-[36px] md:leading-[1.16] lg:text-[38px]">
              {heroTitle}
            </h1>
            <p className="max-w-[48ch] text-[13.5px] leading-relaxed text-white/85 md:text-[15px]">
              {heroSub}
            </p>
            <div className="mt-1 flex flex-wrap items-center gap-2.5">
              <Link
                href={`${prefix}/compare/`}
                className="inline-flex h-10 shrink-0 items-center gap-2 rounded-md bg-fest-sun px-4 text-[13px] font-bold text-fest-sun-ink shadow-soft transition-transform duration-150 hover:-translate-y-px sm:h-11 sm:px-5 sm:text-[14px]"
              >
                {t.home.heroPrimary}
                <ArrowRight size={15} aria-hidden="true" />
              </Link>
              <Link
                href={`${prefix}/search/?sort=drop`}
                className="inline-flex h-10 shrink-0 items-center rounded-md border border-fest-cream/35 bg-white/[0.06] px-4 text-[13px] font-semibold text-fest-cream transition-colors hover:border-fest-cream/60 hover:bg-white/[0.12] sm:h-11 sm:px-5 sm:text-[14px]"
              >
                {t.home.heroSecondary}
              </Link>
            </div>
          </div>
          <div className="relative flex flex-wrap gap-2">
            {settings.quickSearches.map((q, i) => (
              <Link
                key={q}
                href={`${prefix}/search/?q=${encodeURIComponent(q)}`}
                className={`${i > 2 ? "hidden md:inline-flex" : ""} inline-flex h-8 items-center rounded-sm border border-white/15 bg-white/[0.07] px-2.5 text-[11.5px] font-semibold text-fest-cream/90 transition-colors hover:border-fest-sun/60 hover:bg-white/[0.13] hover:text-white sm:px-3 sm:text-[12px]`}
              >
                {q}
              </Link>
            ))}
          </div>
        </section>
        <CompareCard picks={comparisons} />
      </div>

      {/* সোনা-রূপা রেট-বোর্ড — বাজুসের ঘোষণা থেকে দিনে দুইবার হালনাগাদ হয় (workers/jobs/sona-rupa.ts) */}
      <GoldRateBoard lang={lang} />

      <PageBanner page="home" />

      <CategoryTiles tiles={tiles} total={totalModels} lang={lang} />

      <RecentShelf />

      {(settings.showDrops ?? true) && (
        <DealsShelf deals={deals} interval={settings.dropsInterval ?? 4} i18n={i18n} />
      )}

      {(settings.showSpotlight ?? true) && spotlight.categories.length > 0 && (
        <SpotlightShelf categories={spotlight.categories} initial={spotlight.initial} />
      )}

      {(settings.showBrands ?? true) && (
        <BrandMarquee brands={brands} brandCards={brandCards} lang={lang} />
      )}

      <div className="grid gap-4 md:gap-5 lg:grid-cols-[1.6fr_1fr]">
        {(settings.showSellers ?? true) && (
          <BlendedShelf
            tone="pine"
            header={
              <div className="flex flex-col gap-3.5 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                <div className="flex min-w-0 items-start gap-3 sm:items-center">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-fest-sun text-fest-sun-ink shadow-soft sm:size-11">
                    <Store size={19} strokeWidth={2.3} className="sm:size-[21px]" aria-hidden="true" />
                  </span>
                  <div className="flex min-w-0 flex-1 flex-col gap-1">
                    <span className="inline-flex w-fit items-center gap-1.5 rounded-sm bg-fest-cream px-2 py-0.5 text-[10px] leading-none font-bold text-fest-pine sm:text-[11px]">
                      <span className="size-1.5 rounded-full bg-emerald-600" aria-hidden="true" />
                      {t.seller.verified}
                    </span>
                    <h2 className="text-base leading-snug font-bold tracking-tight text-fest-cream sm:text-lg md:text-[21px]">
                      {t.home.sellers}
                    </h2>
                    <p className="line-clamp-2 text-[11.5px] leading-snug text-white/90 sm:line-clamp-1 sm:text-xs md:text-[13px]">
                      {t.home.sellersSub}
                    </p>
                  </div>
                </div>

                <Link
                  href={`${prefix}/sellers/`}
                  className="inline-flex h-9 w-full shrink-0 items-center justify-center gap-1.5 rounded-md bg-fest-sun px-3.5 text-xs font-bold whitespace-nowrap text-fest-sun-ink shadow-soft transition-transform duration-150 hover:-translate-y-px sm:w-auto sm:justify-start sm:px-4 md:text-[13px]"
                >
                  <span>{t.common.seeAll}</span>
                  <ArrowRight size={14} aria-hidden="true" />
                </Link>
              </div>
            }
          >
            <div className="divide-y divide-line-soft overflow-hidden rounded-md border border-line bg-surface shadow-soft">
              {sellers.map((seller) => (
                <SellerCard key={seller.id} seller={seller} lang={lang} />
              ))}
            </div>
          </BlendedShelf>
        )}

        <section
          className="relative flex flex-col items-start justify-center gap-4 overflow-hidden rounded-lg border border-fest-clay bg-fest-clay p-6 text-white shadow-soft md:p-8"
          style={{
            backgroundImage: "linear-gradient(155deg, var(--color-fest-clay) 0%, var(--color-fest-clay-mid) 100%)",
          }}
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-16 -right-16 size-48 rounded-full border-[28px] border-white/[0.06]"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-20 -left-12 size-44 rounded-full bg-fest-sun/[0.08]"
          />
          <span className="relative flex size-11 items-center justify-center rounded-md bg-fest-sun text-fest-sun-ink shadow-soft sm:size-12">
            <Megaphone size={21} strokeWidth={2.2} aria-hidden="true" />
          </span>
          <div className="relative flex flex-col gap-1.5">
            <p className="text-xl leading-[1.28] font-bold text-fest-cream sm:text-[22px]">{t.home.reportTitle}</p>
            <p className="text-[13.5px] leading-relaxed text-white/90 sm:text-sm">{t.home.reportSub}</p>
          </div>
          <SubmitPriceButton className="group relative inline-flex h-10.5 items-center gap-2 rounded-md bg-fest-sun px-5 text-[13.5px] font-bold text-fest-sun-ink shadow-soft transition-transform duration-150 hover:-translate-y-px sm:h-11">
            {t.home.reportCta}
            <ArrowRight
              size={15}
              aria-hidden="true"
              className="transition-transform group-hover:translate-x-0.5"
            />
          </SubmitPriceButton>
        </section>
      </div>
    </div>
  );
}
