import { ArrowRight, ChevronRight, Megaphone, Store } from "lucide-react";
import Link from "next/link";
import { SubmitPriceButton } from "@/components/forms/SubmitPriceButton";
import { BrandMarquee } from "@/components/home/BrandMarquee";
import { CategoryDiscountShelf } from "@/components/home/CategoryDiscountShelf";
import { CategoryTiles } from "@/components/home/CategoryTiles";
import { DealsShelf } from "@/components/home/DealsShelf";
import { DiscountJumpBar } from "@/components/home/DiscountJumpBar";
import { DiscountTierShelf } from "@/components/home/DiscountTierShelf";
import { FeaturedDealsShelf } from "@/components/home/FeaturedDealsShelf";
import { GoldRateBoard } from "@/components/home/GoldRateBoard";
import { RecentShelf } from "@/components/home/RecentShelf";
import { PageBanner } from "@/components/layout/PageBanner";
import { CompareCard } from "@/components/product/CompareCard";
import { SellerLogo } from "@/components/seller/SellerLogo";
import { VerifiedBadge } from "@/components/seller/VerifiedBadge";
import { i18nFor } from "@/i18n/site";
import type { Lang } from "@/lib/preferences";
import type { HomeData } from "@/types/home";
import { splitList } from "@/utils/format";

export function HomeView({ initial, lang }: { initial: HomeData; lang: Lang }) {
  const i18n = i18nFor(lang);
  const { t, prefix } = i18n;
  const { settings, comparisons, tiles, totalModels, deals, discountTiers, brands, brandCards, sellers } = initial;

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
    <div className="flex flex-col gap-5 md:gap-6">
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
        <section className="relative flex flex-col justify-between gap-5 overflow-hidden rounded-xl bg-hero p-5 text-white shadow-hero md:p-8">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -right-24 size-72 rounded-full border-[40px] border-white/5"
          />
          <div className="relative flex flex-col gap-3.5">
            <span className="inline-flex w-fit items-center gap-2 text-[12.5px] font-medium text-white/70">
              <span className="size-1.5 rounded-full bg-live shadow-[0_0_0_3px_color-mix(in_srgb,var(--color-live)_18%,transparent)]" aria-hidden="true" />
              {heroEyebrow}
            </span>
            <h1 className="max-w-xl text-2xl leading-[1.18] font-bold tracking-tight md:text-[40px] md:leading-[1.16]">
              {heroTitle}
            </h1>
            <p className="max-w-[46ch] text-sm leading-relaxed text-white/75 md:text-[15.5px]">
              {heroSub}
            </p>
            <div className="mt-1 flex flex-wrap items-center gap-2.5">
              <Link
                href={`${prefix}/compare/`}
                className="inline-flex h-11 shrink-0 items-center gap-2 rounded-md bg-white px-4 text-[13.5px] font-bold text-brand shadow-[0_10px_24px_-14px_rgb(0_0_0/0.55)] transition-transform hover:-translate-y-px md:h-[46px] md:px-5 md:text-[14.5px]"
              >
                {t.home.heroPrimary}
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
              <Link
                href={`${prefix}/search/?sort=drop`}
                className="inline-flex h-11 shrink-0 items-center rounded-md border border-white/25 px-4 text-[13.5px] font-semibold text-white transition-colors hover:bg-white/10 md:h-[46px] md:px-5 md:text-[14.5px]"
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
                className={`${i > 2 ? "hidden md:inline-flex" : ""} inline-flex h-8 items-center rounded-xs border border-white/15 bg-white/5 px-3 text-[12.5px] font-semibold text-white/80 transition-colors hover:border-white/30 hover:bg-white/10 hover:text-white md:h-[34px] md:px-3.5`}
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

      <DiscountJumpBar tiers={discountTiers} i18n={i18n} />

      <FeaturedDealsShelf
        bucket={discountTiers.tier40}
        href={`${prefix}/search/?sort=drop`}
        i18n={i18n}
      />

      {(settings.showDrops ?? true) && (
        <DealsShelf deals={deals} interval={settings.dropsInterval ?? 4} i18n={i18n} />
      )}

      <DiscountTierShelf
        id="deals-30"
        bucket={discountTiers.tier30}
        badge={t.home.discountTiers.tier30Badge}
        title={t.home.discountTiers.tier30Title}
        subtitle={t.home.discountTiers.tier30Sub}
        href={`${prefix}/search/?sort=drop`}
        tone="accent"
        i18n={i18n}
      />

      <CategoryDiscountShelf categories={discountTiers.tier20Categories} />

      <DiscountTierShelf
        id="deals-10"
        bucket={discountTiers.tier10}
        badge={t.home.discountTiers.tier10Badge}
        title={t.home.discountTiers.tier10Title}
        subtitle={t.home.discountTiers.tier10Sub}
        href={`${prefix}/search/?sort=drop`}
        tone="brand"
        i18n={i18n}
      />

      {(settings.showBrands ?? true) && (
        <section className="content-auto flex flex-col gap-3 py-1">
          <div className="flex flex-col gap-0.5 px-1">
            <h2 className="text-[17px] leading-tight font-bold tracking-tight text-ink md:text-[19px]">
              {t.home.brands}
            </h2>
            <p className="text-[12.5px] text-dim">{t.home.brandsSub}</p>
          </div>
          <BrandMarquee brands={brands} brandCards={brandCards} lang={lang} />
        </section>
      )}

      <div className="grid gap-5 lg:grid-cols-[1.65fr_1fr]">
        {(settings.showSellers ?? true) && (
          <section className="content-auto overflow-hidden rounded-xl border border-line bg-surface shadow-soft">
            <div className="relative flex items-center justify-between gap-3 overflow-hidden bg-gradient-to-r from-[#0f4c5c] via-[#0f766e] to-[#0d9488] px-4 py-3 text-white md:px-5 md:py-3.5">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -top-10 -right-10 size-36 rounded-full bg-white/10"
              />
              <div className="relative flex min-w-0 items-center gap-2.5 md:gap-3">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-white/15 ring-1 ring-white/25 md:size-9">
                  <Store size={17} aria-hidden="true" />
                </span>
                <div className="flex min-w-0 flex-col gap-0.5">
                  <h2 className="truncate text-[15px] leading-tight font-bold tracking-tight md:text-[17px]">
                    {t.home.sellers}
                  </h2>
                  <p className="truncate text-[11.5px] text-white/80 md:text-[12px]">{t.home.sellersSub}</p>
                </div>
              </div>
              <Link
                href={`${prefix}/sellers/`}
                className="relative inline-flex h-8 shrink-0 items-center gap-0.5 rounded-md bg-white px-2.5 text-[11.5px] font-bold whitespace-nowrap text-[#0f4c5c] shadow-sm transition-colors hover:bg-white/90 md:px-3 md:text-[12px]"
              >
                {t.common.seeAll}
                <ChevronRight size={14} aria-hidden="true" />
              </Link>
            </div>
            <div className="grid grid-cols-1 gap-2.5 p-3.5 sm:grid-cols-2 md:p-4">
              {sellers.map((seller, idx) => {
                const [area, ...more] = splitList(seller.area);
                const meta = [t.sellerKind[seller.kind], area && (more.length ? `${area} +${i18n.num(more.length)}` : area)].filter(Boolean).join(" · ");
                const spanLast = sellers.length % 2 === 1 && idx === sellers.length - 1;
                return (
                  <Link
                    key={seller.id}
                    href={`${prefix}/seller/${seller.id}/`}
                    className={`group flex min-w-0 items-center gap-3 rounded-lg border border-line bg-surface p-3 shadow-soft transition-[border-color,box-shadow,transform] hover:-translate-y-px hover:border-brand/45 hover:shadow-lift ${spanLast ? "sm:col-span-2" : ""}`}
                  >
                    <SellerLogo seller={seller} size={40} />
                    <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                      <span className="flex min-w-0 items-center gap-1.5">
                        <span className="truncate text-[14px] font-bold text-ink group-hover:text-brand">{seller.name}</span>
                        <VerifiedBadge verified={seller.verified} lang={lang} />
                      </span>
                      <span className="truncate text-[12px] text-dim">{meta}</span>
                    </span>
                    <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-surface-2 text-faint transition-colors group-hover:bg-brand-soft group-hover:text-brand">
                      <ChevronRight size={14} aria-hidden="true" />
                    </span>
                  </Link>
                );
              })}
            </div>
          </section>
        )}

        <section className="relative flex flex-col items-start justify-center gap-4 overflow-hidden rounded-xl border border-gold/30 bg-gradient-to-br from-gold-soft via-gold-soft/45 to-surface p-6 shadow-soft md:p-8">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-16 -right-16 size-48 rounded-full border-[28px] border-gold/15"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-20 -left-12 size-44 rounded-full bg-gold/10"
          />
          <span className="relative flex size-12 items-center justify-center rounded-xl bg-gradient-to-br from-[#d97706] to-[#b45309] text-white shadow-lift">
            <Megaphone size={22} aria-hidden="true" />
          </span>
          <div className="relative flex flex-col gap-1.5">
            <h2 className="text-xl leading-snug font-bold tracking-tight text-ink md:text-[22px]">{t.home.reportTitle}</h2>
            <p className="text-sm leading-relaxed text-dim">{t.home.reportSub}</p>
          </div>
          <SubmitPriceButton className="group relative inline-flex h-11 items-center gap-2 rounded-lg bg-brand px-5 text-sm font-bold text-brand-ink shadow-lift transition-colors hover:bg-brand-hover">
            {t.home.reportCta}
            <ArrowRight
              size={16}
              aria-hidden="true"
              className="transition-transform group-hover:translate-x-0.5"
            />
          </SubmitPriceButton>
        </section>
      </div>
    </div>
  );
}
