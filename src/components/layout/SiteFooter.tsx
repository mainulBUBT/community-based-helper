import { Mail, Phone } from "lucide-react";
import Link from "@/components/ui/Link";
import { DISCOUNT_MIN_PCT } from "@/config/discounts";
import { i18nFor } from "@/i18n/site";
import type { Lang } from "@/lib/preferences";
import type { SiteSettings } from "@/types/admin";
import type { CategoryInfo } from "@/types/catalog";
import { categoryPath } from "@/utils/url";
import { BrandMark } from "./BrandMark";
import { FooterMobile } from "./FooterMobile";

const navLink =
  "w-fit text-[13.5px] leading-relaxed text-white/70 transition-colors hover:text-live";
const headingClass =
  "mb-1 text-[12px] font-bold tracking-[0.08em] text-white/95 uppercase";
const headingBnClass = "mb-1 text-[13.5px] font-bold text-white";
const listSiteClass =
  "inline-flex h-9 items-center gap-2 rounded-md bg-brand px-3.5 text-[13px] font-semibold text-brand-ink shadow-soft transition-colors hover:bg-brand-hover";

// lucide-react এ আর brand icon নেই, তাই ফেসবুকের "f" নিজে এঁকেছি
function FacebookIcon({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M13.5 21v-7h2.4l.4-3h-2.8V9.1c0-.9.3-1.5 1.6-1.5h1.3V4.9c-.3 0-1.1-.1-2-.1-2 0-3.4 1.2-3.4 3.5V11H8.5v3H11v7h2.5Z" />
    </svg>
  );
}

function YouTubeIcon({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.5 12 3.5 12 3.5s-7.5 0-9.4.6A3 3 0 0 0 .5 6.2 31.6 31.6 0 0 0 0 12a31.6 31.6 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.6 9.4.6 9.4.6s7.5 0 9.4-.6a3 3 0 0 0 2.1-2.1A31.6 31.6 0 0 0 24 12a31.6 31.6 0 0 0-.5-5.8ZM9.6 15.6V8.4l6.3 3.6-6.3 3.6Z" />
    </svg>
  );
}

function FooterContactLink({
  href,
  icon: Icon,
  label,
  tabular = false,
}: {
  href: string;
  icon: typeof Phone;
  label: string;
  tabular?: boolean;
}) {
  return (
    <a
      href={href}
      className="group flex min-w-0 flex-1 items-center gap-3 rounded-md border border-white/[0.08] bg-white/[0.04] px-3 py-2.5 transition-colors hover:border-live/35 hover:bg-white/[0.08]"
    >
      <span className="flex size-8 shrink-0 items-center justify-center rounded-sm bg-brand/20 text-live transition-colors group-hover:bg-brand group-hover:text-brand-ink">
        <Icon size={15} aria-hidden="true" />
      </span>
      <span className={`min-w-0 truncate text-[13px] font-medium text-white/85 group-hover:text-white ${tabular ? "tabular-nums" : ""}`}>
        {label}
      </span>
    </a>
  );
}

export function SiteFooter({
  settings,
  categories,
  lang,
}: {
  settings: SiteSettings;
  categories: CategoryInfo[];
  lang: Lang;
}) {
  const { t, num, prefix } = i18nFor(lang);
  const siteName = settings.name;
  const topCategories = categories.filter((c) => !c.parent);
  const hasContact = Boolean(settings.phone || settings.email);
  const colTitle = lang === "en" ? headingClass : headingBnClass;
  const socials = [
    settings.facebook && { href: settings.facebook, label: "Facebook", icon: FacebookIcon },
    settings.youtube && { href: settings.youtube, label: "YouTube", icon: YouTubeIcon },
  ].filter(Boolean) as { href: string; label: string; icon: typeof FacebookIcon }[];
  const listSiteHref = settings.email
    ? `mailto:${settings.email}?subject=${encodeURIComponent(t.footer.listSiteSubject)}`
    : `${prefix}/contact/`;

  return (
    <>
      <footer className="relative mt-12 hidden overflow-hidden bg-footer text-white md:block">
        <div
          aria-hidden="true"
          className="h-px bg-gradient-to-r from-transparent via-brand/70 to-transparent"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 size-72 rounded-full bg-brand/10 blur-3xl"
        />

        <div
          className={`page-container relative grid gap-8 py-12 md:grid-cols-2 lg:gap-6 xl:gap-10 ${
            hasContact
              ? "lg:grid-cols-[minmax(0,1.35fr)_minmax(0,0.8fr)_minmax(0,0.75fr)_minmax(0,1.3fr)]"
              : "lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)_minmax(0,1fr)]"
          }`}
        >
          <div className="flex flex-col gap-4 md:col-span-2 lg:col-span-1">
            <Link href={`${prefix}/`} className="flex w-fit items-center gap-2.5 text-xl font-bold tracking-tight text-white">
              <BrandMark size={36} inverted />
              <span>{siteName}</span>
            </Link>
            <p className="max-w-[34ch] text-[13.5px] leading-relaxed text-white/70">
              {(lang === "en" ? settings.taglineEn : settings.tagline) || t.footer.tagline}
            </p>
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              {settings.email ? (
                <a href={listSiteHref} className={listSiteClass}>
                  <Mail size={14} aria-hidden="true" />
                  {t.footer.listSite}
                </a>
              ) : (
                <Link href={listSiteHref} className={listSiteClass}>
                  <Mail size={14} aria-hidden="true" />
                  {t.footer.listSite}
                </Link>
              )}
              {socials.map(({ href, label, icon: Icon }) => (
                <a
                  key={href}
                  href={href}
                  target="_blank"
                  rel="noopener"
                  aria-label={label}
                  className="flex size-9 items-center justify-center rounded-md border border-white/10 bg-white/[0.05] text-white/80 transition-colors hover:border-live/45 hover:bg-white/10 hover:text-white"
                >
                  <Icon size={16} />
                </a>
              ))}
            </div>
          </div>

          <nav aria-label={t.footer.explore} className="flex flex-col gap-2">
            <span className={colTitle}>{t.footer.explore}</span>
            <Link href={`${prefix}/search/?sort=off&minOff=${DISCOUNT_MIN_PCT}&stock=1`} className={navLink}>
              {t.nav.drops}
            </Link>
            <Link href={`${prefix}/compare/`} className={navLink}>
              {t.nav.compare}
            </Link>
            <Link href={`${prefix}/sellers/`} className={navLink}>
              {t.nav.sellers}
            </Link>
            <Link href={`${prefix}/saved/`} className={navLink}>
              {t.nav.saved}
            </Link>
            <Link href="/sona-rupa/" className={navLink}>
              {t.footer.goldRates}
            </Link>
          </nav>

          <nav aria-label={t.footer.support} className="flex flex-col gap-2">
            <span className={colTitle}>{t.footer.support}</span>
            <Link href={`${prefix}/about/`} className={navLink}>
              {t.about.title}
            </Link>
            <Link href={`${prefix}/faq/`} className={navLink}>
              {t.faq.title}
            </Link>
            <Link href={`${prefix}/contact/`} className={navLink}>
              {t.contact.title}
            </Link>
          </nav>

          {hasContact && (
            <div className="flex flex-col gap-2.5 md:col-span-2 lg:col-span-1">
              <span className={colTitle}>{t.footer.contact}</span>
              <div className="flex flex-col gap-2 sm:flex-row lg:flex-col">
                {settings.phone && (
                  <FooterContactLink href={`tel:${settings.phone}`} icon={Phone} label={settings.phone} tabular />
                )}
                {settings.email && (
                  <FooterContactLink href={`mailto:${settings.email}`} icon={Mail} label={settings.email} />
                )}
              </div>
            </div>
          )}
        </div>

        {topCategories.length > 0 && (
          <div className="relative border-t border-white/[0.08]">
            <div className="page-container flex flex-col gap-3 py-5 lg:flex-row lg:items-baseline lg:gap-5">
              <span
                className={`shrink-0 text-white/55 ${
                  lang === "en"
                    ? "text-[11px] font-bold tracking-[0.12em] uppercase"
                    : "text-[12px] font-bold"
                }`}
              >
                {t.footer.categories}
              </span>
              <nav aria-label={t.footer.categories} className="flex flex-wrap gap-1.5">
                {topCategories.map((c) => (
                  <Link
                    key={c.slug}
                    href={categoryPath(prefix, c.slug)}
                    className="rounded-xs border border-white/[0.07] bg-white/[0.03] px-2.5 py-1 text-[12.5px] font-medium text-white/70 transition-colors hover:border-live/35 hover:bg-white/[0.08] hover:text-white"
                  >
                    {lang === "en" ? c.nameEn : c.name}
                  </Link>
                ))}
              </nav>
            </div>
          </div>
        )}

        <div className="relative border-t border-white/[0.08] bg-black/20">
          <div className="page-container flex flex-wrap items-center justify-between gap-x-6 gap-y-2 py-4">
            <p className="text-[12px] text-white/55">
              {t.footer.rights(siteName, num(new Date().getFullYear()))}
            </p>
            <nav aria-label={t.footer.more} className="flex items-center gap-5">
              <Link href={`${prefix}/privacy/`} className="text-[12px] text-white/60 transition-colors hover:text-white">
                {t.privacy.title}
              </Link>
              <Link href={`${prefix}/terms/`} className="text-[12px] text-white/60 transition-colors hover:text-white">
                {t.terms.title}
              </Link>
            </nav>
          </div>
        </div>
      </footer>

      {/* মোবাইলে ফুটারের বদলে ছোট, হালকা একটা সারি */}
      <FooterMobile label={t.footer.follow}>
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-semibold whitespace-nowrap text-dim">{t.footer.follow}</span>
            {socials.map(({ href, label, icon: Icon }) => (
              <a
                key={href}
                href={href}
                target="_blank"
                rel="noopener"
                aria-label={label}
                className="flex size-7 items-center justify-center rounded-full bg-brand-soft text-brand-text transition hover:bg-brand hover:text-brand-ink active:scale-95"
              >
                <Icon size={14} />
              </a>
            ))}
          </div>
          {settings.email ? (
            <a
              href={listSiteHref}
              className="inline-flex h-7 shrink-0 items-center gap-1 rounded-md border border-brand/30 bg-brand-soft/80 px-2.5 text-[11px] font-semibold whitespace-nowrap text-brand-text transition-colors hover:border-brand hover:bg-brand-soft"
            >
              <Mail size={12} aria-hidden="true" />
              {t.footer.listSite}
            </a>
          ) : (
            <Link
              href={listSiteHref}
              className="inline-flex h-7 shrink-0 items-center gap-1 rounded-md border border-brand/30 bg-brand-soft/80 px-2.5 text-[11px] font-semibold whitespace-nowrap text-brand-text transition-colors hover:border-brand hover:bg-brand-soft"
            >
              <Mail size={12} aria-hidden="true" />
              {t.footer.listSite}
            </Link>
          )}
        </div>
        <div className="flex items-center justify-center gap-x-4 border-t border-line-soft/70 pt-2 text-[11px] text-dim">
          <Link href={`${prefix}/privacy/`} className="hover:text-brand-text">
            {t.privacy.title}
          </Link>
          <span aria-hidden="true" className="text-line">·</span>
          <Link href={`${prefix}/terms/`} className="hover:text-brand-text">
            {t.terms.title}
          </Link>
        </div>
      </FooterMobile>
    </>
  );
}
