import { Bookmark, Megaphone } from "lucide-react";
import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { BrandMark } from "@/components/layout/BrandMark";
import { AnalyticsTracker } from "@/components/layout/AnalyticsTracker";
import { BottomNav } from "@/components/layout/BottomNav";
import { CategoryStrip } from "@/components/layout/CategoryStrip";
import { HeaderFrame } from "@/components/layout/HeaderFrame";
import { HeaderNav } from "@/components/layout/HeaderNav";
import { HeaderSearch } from "@/components/layout/HeaderSearch";
import { NavProgress } from "@/components/layout/NavProgress";
import { InstallButton } from "@/components/layout/InstallButton";
import { LanguageButton, ThemeButton } from "@/components/layout/PreferenceButtons";
import { PromoPopup } from "@/components/layout/PromoPopup";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { i18nFor } from "@/i18n/site";
import { BannerProvider } from "@/lib/banner";
import { CategoriesProvider } from "@/lib/categories";
import type { Lang } from "@/lib/preferences";
import type { SiteSettings } from "@/types/admin";
import type { CategoryInfo } from "@/types/catalog";
import { AppSplash } from "./AppSplash";

function Announcement({ settings, lang }: { settings: SiteSettings; lang: Lang }) {
  const text =
    lang === "en"
      ? settings.announcementEn || settings.announcement
      : settings.announcement || settings.announcementEn;
  if (!text) return null;
  const body = (
    <span className="flex items-center justify-center gap-2">
      <Megaphone size={15} aria-hidden="true" />
      {text}
    </span>
  );
  return (
    <div className="bg-gold px-4 py-2 text-center text-[13px] font-semibold text-gold-ink">
      {settings.announcementLink ? (
        <a
          href={settings.announcementLink}
          className="underline-offset-2 hover:underline"
        >
          {body}
        </a>
      ) : (
        body
      )}
    </div>
  );
}

export function AppShell({
  settings,
  categories,
  lang,
  children,
}: {
  settings: SiteSettings;
  categories: CategoryInfo[];
  lang: Lang;
  children: ReactNode;
}) {
  const { t, prefix } = i18nFor(lang);
  const siteName = lang === "en" && settings.nameEn ? settings.nameEn : settings.name;
  const top = categories.filter((category) => !category.parent);
  const banner = {
    bannerEnabled: settings.bannerEnabled,
    bannerImage: settings.bannerImage,
    bannerImageMobile: settings.bannerImageMobile,
    bannerLink: settings.bannerLink,
    bannerAlt: settings.bannerAlt,
    bannerPages: settings.bannerPages,
  };
  const popup = {
    popupEnabled: settings.popupEnabled,
    popupImage: settings.popupImage,
    popupLink: settings.popupLink,
    popupAlt: settings.popupAlt,
  };

  return (
    <CategoriesProvider categories={categories}>
      <BannerProvider banner={banner}>
        <div className="flex min-h-dvh flex-col">
          <Suspense>
            <NavProgress />
          </Suspense>
          <AnalyticsTracker />
          <AppSplash name={settings.name} />
          <Announcement settings={settings} lang={lang} />
          <PromoPopup settings={popup} />
          <HeaderFrame className="sticky top-0 z-40 border-b border-line-soft bg-surface shadow-sm">
            <div className="page-container flex h-16 items-center gap-3 lg:gap-4 2xl:gap-6">
              <Link
                href={`${prefix}/`}
                className="flex min-w-[118px] shrink-0 items-center gap-2 text-xl font-bold tracking-tight text-ink"
              >
                <BrandMark size={32} />
                {siteName}
              </Link>
              <HeaderSearch placement="desktop" examples={settings.quickSearches} />
              <span className="flex-1" />
              <HeaderNav lang={lang} />
              <div className="flex shrink-0 items-center gap-2">
                <InstallButton />
                <Link
                  href={`${prefix}/saved/`}
                  aria-label={t.nav.saved}
                  className="hidden size-9 shrink-0 items-center justify-center rounded-md border border-line bg-surface text-ink transition-colors hover:border-brand/60 hover:bg-surface-2 hover:text-brand-text md:flex"
                >
                  <Bookmark size={17} aria-hidden="true" />
                </Link>
                <LanguageButton />
                <ThemeButton />
              </div>
            </div>
            <HeaderSearch placement="mobile" examples={settings.quickSearches} />
            <div className="hidden md:block xl:hidden">
              <Suspense fallback={<div className="h-11 bg-bar" />}>
                <CategoryStrip categories={top} lang={lang} />
              </Suspense>
            </div>
          </HeaderFrame>

          <main className="page-container flex-1 pt-5 pb-5 md:pb-0">
            {children}
          </main>
          <SiteFooter settings={settings} categories={categories} lang={lang} />

          <BottomNav lang={lang} />
        </div>
      </BannerProvider>
    </CategoriesProvider>
  );
}
