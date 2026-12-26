import { ArrowRight, Megaphone } from "lucide-react";
import Link from "next/link";
import { SubmitPriceButton } from "@/components/forms/SubmitPriceButton";
import { BrandMarquee } from "@/components/home/BrandMarquee";
import { BudgetDealsShelf } from "@/components/home/BudgetDealsShelf";
import { CategoryTiles } from "@/components/home/CategoryTiles";
import { DealsShelf } from "@/components/home/DealsShelf";
import { GoldRateBoard } from "@/components/home/GoldRateBoard";
import { RecentShelf } from "@/components/home/RecentShelf";
import { RotatingDiscountShelves } from "@/components/home/RotatingDiscountShelves";
import { ShelfActionLink, ShelfHeader } from "@/components/home/Shelf";
import { SpotlightShelf } from "@/components/home/SpotlightShelf";
import { PageBanner } from "@/components/layout/PageBanner";
import { CompareCard } from "@/components/product/CompareCard";
import { SellerLogo } from "@/components/seller/SellerLogo";
import { VerifiedBadge } from "@/components/seller/VerifiedBadge";
import {
  BUDGET_DEAL_MAX_PRICE,
  DISCOUNT_MIN_PCT,
} from "@/config/discounts";
import { formatTaka } from "@/utils/format";
import { i18nFor } from "@/i18n/site";
import type { Lang } from "@/lib/preferences";
import type { HomeData } from "@/types/home";

export function HomeView({ initial, lang }: { initial: HomeData; lang: Lang }) {
  const i18n = i18nFor(lang);
  const { t, num, prefix } = i18n;
  const { settings, comparisons, tiles, totalModels, deals, discountShelves, spotlight, brands, brandCards, sellers, sellerCounts } = initial;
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
            backgroundImage:
              "radial-gradient(rgb(255 255 255 / 0.055) 1px, transparent 1px), linear-gradient(135deg, #128077 0%, #0b6059 100%)",
            backgroundSize: "24px 24px, auto",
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
        <DealsShelf deals={deals} i18n={i18n} />
      )}

      {(settings.showSpotlight ?? true) && spotlight.categories.length > 0 && (
        <SpotlightShelf categories={spotlight.categories} initial={spotlight.initial} />
      )}

      {(settings.showDrops ?? true) && discountShelves && (
        <BudgetDealsShelf
          eyebrow={t.home.budgetDealsTitle}
          title={t.home.budgetDealsEyebrow(num(discountShelves.budget.maxOff), formatTaka(BUDGET_DEAL_MAX_PRICE, lang))}
          href={`${prefix}/search/?sort=off&minOff=${DISCOUNT_MIN_PCT}&max=${BUDGET_DEAL_MAX_PRICE}&stock=1`}
          shelf={discountShelves.budget}
          i18n={i18n}
        />
      )}

      {(settings.showDrops ?? true) && discountShelves && discountShelves.rotating.length > 0 && (
        <RotatingDiscountShelves pool={discountShelves.rotating} />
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
            </p>
          </div>
          <BrandMarquee brands={brands} brandCards={brandCards} lang={lang} />
        </section>
      )}

      <div className="grid gap-4 lg:grid-cols-[1.6fr_1fr]">
        {(settings.showSellers ?? true) && (
          <section className="content-auto relative flex flex-col gap-3.5 overflow-hidden rounded-lg bg-gradient-to-br from-brand-soft/65 via-surface to-surface p-3.5 shadow-lift sm:p-4 md:p-5">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                backgroundImage: "radial-gradient(color-mix(in srgb, var(--color-brand) 11%, transparent) 1px, transparent 1px)",
                backgroundSize: "22px 22px",
              }}
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -top-20 -right-16 size-56 rounded-full border-[30px] border-brand/[0.06]"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -top-8 -right-4 size-32 rounded-full border border-brand/[0.12]"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-24 -left-16 size-48 rounded-full bg-brand/[0.055]"
            />

            <div className="relative z-10">
              <ShelfHeader
                eyebrow={t.seller.verified}
                title={t.home.sellers}
                lang={lang}
                className="border-brand/15"
                action={<ShelfActionLink href={`${prefix}/sellers/`} label={t.common.seeAll} className="bg-surface/90 shadow-soft" />}
              />
            </div>

            <div className="relative z-10 grid flex-1 grid-cols-2 gap-2.5 sm:grid-cols-3">
              {sellers.map((seller) => {
                const count = sellerCounts?.[seller.id] ?? 0;
                return (
                  <Link
                    key={seller.id}
                    href={`${prefix}/seller/${seller.id}/`}
                    className="group flex min-w-0 flex-col items-center justify-center gap-2 rounded-md border border-line/80 bg-surface/95 px-2.5 py-3.5 text-center shadow-soft backdrop-blur-[2px] transition-[border-color,box-shadow,transform,background-color] duration-150 hover:-translate-y-0.5 hover:border-brand/45 hover:bg-surface hover:shadow-lift"
                  >
                    <span className="flex size-12 shrink-0 items-center justify-center rounded-md bg-white p-1.5 ring-1 ring-line-soft transition-transform duration-150 group-hover:scale-105">
                      <SellerLogo seller={seller} size={36} />
                    </span>
                    <span className="flex w-full min-w-0 flex-col items-center gap-0.5">
                      <span className="flex max-w-full items-center justify-center gap-1">
                        <span className="truncate text-sm font-semibold text-ink transition-colors group-hover:text-brand-text">
                          {seller.name}
                        </span>
                        {seller.verified && <VerifiedBadge verified size={15} lang={lang} />}
                      </span>
                      <span className="truncate text-xs font-medium text-dim tabular-nums">
                        {count > 0 ? t.seller.products(num(count)) : t.sellerKind[seller.kind]}
                      </span>
                    </span>
                  </Link>
                );
              })}
            </div>
          </section>
        )}

        <section className="relative flex flex-col justify-between gap-6 overflow-hidden rounded-lg bg-gradient-to-br from-gold-soft via-gold-soft/80 to-accent-soft/80 p-5 shadow-lift ring-1 ring-gold/25 sm:p-6">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              backgroundImage: "radial-gradient(color-mix(in srgb, var(--color-gold) 15%, transparent) 1px, transparent 1px)",
              backgroundSize: "20px 20px",
            }}
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-20 -right-20 size-56 rounded-full border-[32px] border-gold/14"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-8 -right-8 size-32 rounded-full border border-gold/25"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 -left-16 size-52 rounded-full bg-gold/12"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -right-12 -bottom-16 size-36 rounded-full border-[18px] border-accent/[0.06]"
          />

          <div className="relative z-10 flex flex-col items-start gap-4">
            <span className="flex size-12 items-center justify-center rounded-lg bg-gradient-to-br from-gold to-accent text-gold-ink shadow-[0_12px_26px_-10px_rgb(217_119_6/0.6)] ring-4 ring-surface/55">
              <Megaphone size={22} strokeWidth={2.2} aria-hidden="true" />
            </span>
            <div className="flex flex-col gap-1.5">
              <h2 className="text-[20px] leading-[1.28] font-bold text-ink sm:text-[22px]">{t.home.reportTitle}</h2>
              <p className="max-w-[38ch] text-[13.5px] leading-relaxed text-dim sm:text-sm">{t.home.reportSub}</p>
            </div>
          </div>

          <div className="relative z-10 border-t border-gold/25 pt-4">
            <SubmitPriceButton className="group inline-flex h-11 w-full items-center justify-center gap-2 rounded-md bg-brand px-5 text-[13.5px] font-bold text-brand-ink shadow-[0_12px_24px_-12px_rgb(15_118_110/0.65)] transition-[background-color,transform] hover:-translate-y-px hover:bg-brand-hover">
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
