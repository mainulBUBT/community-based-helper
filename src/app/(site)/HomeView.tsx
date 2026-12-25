import { ArrowRight, ChevronRight, Megaphone } from "lucide-react";
import Link from "next/link";
import { SubmitPriceButton } from "@/components/forms/SubmitPriceButton";
import { BrandMarquee } from "@/components/home/BrandMarquee";
import { CategoryTiles } from "@/components/home/CategoryTiles";
import { DealsShelf } from "@/components/home/DealsShelf";
import { GoldRateBoard } from "@/components/home/GoldRateBoard";
import { RecentShelf } from "@/components/home/RecentShelf";
import { SectionEyebrow } from "@/components/home/Shelf";
import { SpotlightShelf } from "@/components/home/SpotlightShelf";
import { PageBanner } from "@/components/layout/PageBanner";
import { CompareCard } from "@/components/product/CompareCard";
import { SellerLogo } from "@/components/seller/SellerLogo";
import { VerifiedBadge } from "@/components/seller/VerifiedBadge";
import { i18nFor } from "@/i18n/site";
import type { Lang } from "@/lib/preferences";
import type { HomeData } from "@/types/home";

export function HomeView({ initial, lang }: { initial: HomeData; lang: Lang }) {
  const i18n = i18nFor(lang);
  const { t, num, prefix } = i18n;
  const { settings, comparisons, tiles, totalModels, deals, spotlight, brands, brandCards, sellers, sellerCounts } = initial;
  const maxBrandOff = brandCards?.length ? Math.max(...brandCards.map((b) => b.maxOff), 0) : 0;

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
          className="relative flex flex-col justify-between gap-6 overflow-hidden rounded-lg bg-hero p-5 text-white shadow-hero ring-1 ring-inset ring-white/12 sm:p-6 md:p-8"
          style={{
            backgroundImage: "radial-gradient(rgb(255 255 255 / 0.055) 1px, transparent 1px)",
            backgroundSize: "24px 24px",
          }}
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -right-24 size-72 rounded-full border-[40px] border-white/[0.06]"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-10 -right-10 size-44 rounded-full border border-white/[0.09]"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 -left-20 size-52 rounded-full border-[26px] border-white/[0.04]"
          />
          <div className="relative flex flex-col gap-3.5">
            <span className="inline-flex w-fit items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[12px] leading-none font-medium text-white/95">
              <span className="size-1.5 rounded-full bg-live shadow-[0_0_0_3px_color-mix(in_srgb,var(--color-live)_22%,transparent)]" aria-hidden="true" />
              {heroEyebrow}
            </span>
            <h1 className={`max-w-xl text-2xl font-bold text-white sm:text-3xl md:text-[38px] ${lang === "en" ? "leading-[1.16] tracking-tight" : "leading-[1.26] md:leading-[1.22]"}`}>
              {heroTitle}
            </h1>
            <p className="max-w-[46ch] text-[14px] leading-relaxed text-white/90 md:text-[15.5px]">
              {heroSub}
            </p>
            <div className="mt-1 flex flex-wrap items-center gap-2.5">
              <Link
                href={`${prefix}/compare/`}
                className="inline-flex h-11 shrink-0 items-center gap-2 rounded-md bg-white px-4 text-[13.5px] font-bold text-hero shadow-[0_10px_24px_-14px_rgb(0_0_0/0.55)] transition-transform hover:-translate-y-px md:h-[46px] md:px-5 md:text-[14.5px]"
              >
                {t.home.heroPrimary}
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
              <Link
                href={`${prefix}/search/?sort=drop`}
                className="inline-flex h-11 shrink-0 items-center rounded-md border border-white/30 bg-white/10 px-4 text-[13.5px] font-semibold text-white transition-colors hover:border-white/55 hover:bg-white/15 md:h-[46px] md:px-5 md:text-[14.5px]"
              >
                {t.home.heroSecondary}
              </Link>
            </div>
          </div>
          <div className="relative flex flex-wrap gap-2 border-t border-white/12 pt-4">
            {settings.quickSearches.map((q, i) => (
              <Link
                key={q}
                href={`${prefix}/search/?q=${encodeURIComponent(q)}`}
                className={`${i > 2 ? "hidden md:inline-flex" : ""} inline-flex h-8 items-center rounded-xs border border-white/20 bg-white/[0.08] px-3 text-[12.5px] font-semibold text-white/95 transition-colors hover:border-white/45 hover:bg-white/15 hover:text-white md:h-[34px] md:px-3.5`}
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
        <section className="content-auto flex flex-col gap-4 rounded-md bg-gradient-to-b from-brand-soft/60 to-transparent px-1 py-5 sm:px-2 sm:py-6">
          <div className="flex flex-col items-center gap-1.5 text-center">
            <h2
              className={`leading-snug font-bold text-ink ${
                lang === "en"
                  ? "text-[17px] tracking-[0.04em] uppercase sm:text-[19px]"
                  : "text-[18px] sm:text-[21px]"
              }`}
            >
              {t.home.brands}
            </h2>
            <p className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-[12.5px] text-dim sm:text-[13px]">
              <span>{t.home.brandsSub}</span>
              {maxBrandOff > 0 && (
                <span className="inline-flex items-center rounded-full bg-sale-soft px-2 py-0.5 text-[11px] leading-none font-bold text-sale tabular-nums">
                  {t.home.brandUpToOff(num(maxBrandOff))}
                </span>
              )}
              <span className="inline-flex items-center rounded-full bg-brand-soft px-2 py-0.5 text-[11px] leading-none font-bold text-brand-text tabular-nums">
                {num(brandCards?.length || brands.length)}
              </span>
            </p>
          </div>
          <BrandMarquee brands={brands} brandCards={brandCards} lang={lang} />
        </section>
      )}

      <div className="grid gap-4 lg:grid-cols-[1.6fr_1fr]">
        {(settings.showSellers ?? true) && (
          <section className="content-auto flex flex-col gap-3.5 rounded-md bg-surface p-3.5 shadow-sm sm:p-4 md:p-5">
            <div className="flex items-center justify-between gap-3 border-b border-line-soft/70 pb-2.5">
              <div className="flex min-w-0 flex-1 flex-col items-start gap-1.5">
                <SectionEyebrow>{t.seller.verified}</SectionEyebrow>
                <h2
                  className={`leading-snug font-bold text-ink ${
                    lang === "en"
                      ? "text-[15.5px] tracking-[0.04em] uppercase sm:text-[17px] md:text-[19px]"
                      : "text-[17px] sm:text-[19px] md:text-[22px]"
                  }`}
                >
                  {t.home.sellers}
                </h2>
              </div>
              <Link
                href={`${prefix}/sellers/`}
                className="inline-flex h-8 shrink-0 items-center gap-0.5 rounded-md border border-brand/25 bg-brand-soft/60 px-2.5 text-[12px] font-semibold whitespace-nowrap text-brand-text transition-colors hover:border-brand hover:bg-brand-soft sm:h-9 sm:gap-1 sm:px-3.5 sm:text-[13px]"
              >
                <span>{t.common.seeAll}</span>
                <ChevronRight size={14} className="sm:size-[15px]" aria-hidden="true" />
              </Link>
            </div>

            <div className="grid flex-1 grid-cols-2 gap-2.5 sm:grid-cols-3">
              {sellers.map((seller) => {
                const count = sellerCounts?.[seller.id] ?? 0;
                return (
                  <Link
                    key={seller.id}
                    href={`${prefix}/seller/${seller.id}/`}
                    className="group flex min-w-0 flex-col items-center justify-center gap-2 rounded-sm border border-line bg-surface px-2.5 py-3.5 text-center shadow-soft transition-[border-color,box-shadow,transform] duration-150 hover:-translate-y-0.5 hover:border-brand/45 hover:shadow-lift"
                  >
                    <span className="flex size-12 shrink-0 items-center justify-center rounded-md bg-white p-1.5 ring-1 ring-line-soft transition-transform duration-150 group-hover:scale-105">
                      <SellerLogo seller={seller} size={36} />
                    </span>
                    <span className="flex w-full min-w-0 flex-col items-center gap-0.5">
                      <span className="flex max-w-full items-center justify-center gap-1">
                        <span className="truncate text-[13px] font-semibold text-ink transition-colors group-hover:text-brand-text">
                          {seller.name}
                        </span>
                        {seller.verified && <VerifiedBadge verified size={14} lang={lang} />}
                      </span>
                      <span className="truncate text-[11px] font-medium text-dim tabular-nums">
                        {count > 0 ? t.seller.products(num(count)) : t.sellerKind[seller.kind]}
                      </span>
                    </span>
                  </Link>
                );
              })}
            </div>
          </section>
        )}

        <section className="flex flex-col justify-between gap-6 rounded-md border border-gold/40 border-t-2 border-t-gold bg-gradient-to-br from-gold-soft via-accent-soft/65 to-surface p-5 shadow-lift sm:p-6">
          <div className="flex flex-col items-start gap-3.5">
            <span className="flex size-11 items-center justify-center rounded-md bg-gold text-gold-ink shadow-soft">
              <Megaphone size={20} strokeWidth={2.2} aria-hidden="true" />
            </span>
            <div className="flex flex-col gap-1.5">
              <h2 className="text-[20px] leading-[1.28] font-bold text-ink sm:text-[22px]">{t.home.reportTitle}</h2>
              <p className="max-w-[38ch] text-[13.5px] leading-relaxed text-dim sm:text-sm">{t.home.reportSub}</p>
            </div>
          </div>

          <div className="border-t border-gold/25 pt-4">
            <SubmitPriceButton className="group inline-flex h-11 w-full items-center justify-center gap-2 rounded-md bg-hero px-5 text-[13.5px] font-bold text-white shadow-soft transition-[opacity,transform] hover:-translate-y-px hover:opacity-90">
              {t.home.reportCta}
              <ArrowRight
                size={15}
                aria-hidden="true"
                className="transition-transform group-hover:translate-x-0.5"
              />
            </SubmitPriceButton>
          </div>
        </section>
      </div>
    </div>
  );
}
