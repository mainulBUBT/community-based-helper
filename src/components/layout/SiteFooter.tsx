import { Mail, Phone } from "lucide-react";
import Link from "next/link";
import { SubmitPriceButton } from "@/components/forms/SubmitPriceButton";
import { i18nFor } from "@/i18n/site";
import type { Lang } from "@/lib/preferences";
import type { SiteSettings } from "@/types/admin";
import type { CategoryInfo } from "@/types/catalog";
import { categoryPath } from "@/utils/url";
import { BrandMark } from "./BrandMark";
import { FooterMobile } from "./FooterMobile";

const link = "text-[13px] text-white/80 transition-colors hover:text-fest-sun";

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
  const siteName = lang === "en" && settings.nameEn ? settings.nameEn : settings.name;
  const socials = [
    settings.facebook && { href: settings.facebook, label: "Facebook", icon: FacebookIcon },
    settings.youtube && { href: settings.youtube, label: "YouTube", icon: YouTubeIcon },
  ].filter(Boolean) as { href: string; label: string; icon: typeof FacebookIcon }[];
  const hasContact = Boolean(settings.phone || settings.email);
  const heading = `mb-2 text-[11px] font-bold text-fest-sun ${lang === "en" ? "tracking-[0.12em] uppercase" : ""}`;

  return (
    <>
      <footer
        className="relative mt-10 hidden overflow-hidden border-t border-fest-pine bg-hero text-white ring-1 ring-inset ring-white/10 md:block"
        style={{
          backgroundImage:
            "linear-gradient(155deg, var(--color-fest-pine) 0%, var(--color-hero) 55%, var(--color-fest-night) 100%)",
        }}
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -top-28 -right-24 size-72 rounded-full border-[38px] border-white/[0.04]"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -left-20 size-56 rounded-full border-[28px] border-fest-sun/[0.05]"
        />

        <div
          className={`page-container relative grid gap-8 py-10 sm:grid-cols-2 ${
            hasContact
              ? "lg:grid-cols-[1.3fr_1.45fr_0.95fr_1fr]"
              : "lg:grid-cols-[1.3fr_1.5fr_1fr]"
          }`}
        >
          <div className="flex flex-col gap-3.5">
            <Link href={`${prefix}/`} className="flex w-fit items-center gap-2.5 text-xl font-bold text-fest-cream">
              <BrandMark size={34} inverted />
              {siteName}
            </Link>
            <p className="max-w-[30ch] text-[13px] leading-relaxed text-white/80">
              {(lang === "en" ? settings.taglineEn : settings.tagline) || t.footer.tagline}
            </p>
            {socials.length > 0 && (
              <div className="mt-1 flex items-center gap-2">
                {socials.map(({ href, label, icon: Icon }) => (
                  <a
                    key={href}
                    href={href}
                    target="_blank"
                    rel="noopener"
                    aria-label={label}
                    className="flex size-9 items-center justify-center rounded-md border border-white/15 bg-white/[0.07] text-fest-cream transition-colors hover:border-fest-sun hover:bg-fest-sun hover:text-fest-sun-ink"
                  >
                    <Icon size={16} />
                  </a>
                ))}
              </div>
            )}
          </div>

          <nav aria-label={t.footer.categories} className="flex flex-col gap-1.5">
            <span className={heading}>{t.footer.categories}</span>
            <div className="thin-scrollbar grid max-h-56 grid-cols-2 gap-x-6 gap-y-2 overflow-y-auto pr-2">
              {categories.map((c) => (
                <Link key={c.slug} href={categoryPath(prefix, c.slug)} className={link}>
                  {lang === "en" ? c.nameEn : c.name}
                </Link>
              ))}
            </div>
          </nav>

          <nav aria-label={t.footer.explore} className="flex flex-col gap-2">
            <span className={heading}>{t.footer.explore}</span>
            <Link href={`${prefix}/search/?sort=drop`} className={link}>
              {t.nav.drops}
            </Link>
            {lang === "bn" && (
              <Link href="/sona-rupa/" className={link}>
                {t.nav.gold}
              </Link>
            )}
            <Link href={`${prefix}/compare/`} className={link}>
              {t.nav.compare}
            </Link>
            <Link href={`${prefix}/sellers/`} className={link}>
              {t.nav.sellers}
            </Link>
            <Link href={`${prefix}/saved/`} className={link}>
              {t.nav.saved}
            </Link>
            <Link href={`${prefix}/about/`} className={link}>
              {t.about.title}
            </Link>
            <Link href={`${prefix}/faq/`} className={link}>
              {t.faq.title}
            </Link>
            <Link href={`${prefix}/contact/`} className={link}>
              {t.contact.title}
            </Link>
            <SubmitPriceButton className="mt-1 inline-flex w-fit items-center rounded-md bg-fest-sun px-3 py-1.5 text-left text-[12.5px] font-bold text-fest-sun-ink shadow-soft transition-transform duration-150 hover:-translate-y-px">
              {t.footer.reportPrice}
            </SubmitPriceButton>
          </nav>

          {hasContact && (
            <div className="flex flex-col gap-2.5">
              <span className={heading}>{t.footer.contact}</span>
              {settings.phone && (
                <a href={`tel:${settings.phone}`} className={`${link} flex items-center gap-2.5`}>
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-md border border-white/15 bg-white/[0.07] text-fest-sun">
                    <Phone size={14} aria-hidden="true" />
                  </span>
                  <span className="tabular-nums">{settings.phone}</span>
                </a>
              )}
              {settings.email && (
                <a href={`mailto:${settings.email}`} className={`${link} flex items-center gap-2.5`}>
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-md border border-white/15 bg-white/[0.07] text-fest-sun">
                    <Mail size={14} aria-hidden="true" />
                  </span>
                  <span className="truncate">{settings.email}</span>
                </a>
              )}
            </div>
          )}
        </div>

        <div className="relative border-t border-white/10 bg-black/15">
          <div className="page-container flex flex-wrap items-center justify-between gap-x-6 gap-y-2 py-3.5">
            <p className="text-xs text-white/75">{t.footer.rights(siteName, num(new Date().getFullYear()))}</p>
            <nav aria-label={t.footer.more} className="flex items-center gap-5">
              <Link href={`${prefix}/privacy/`} className="text-xs text-white/75 transition-colors hover:text-fest-sun">
                {t.privacy.title}
              </Link>
              <Link href={`${prefix}/terms/`} className="text-xs text-white/75 transition-colors hover:text-fest-sun">
                {t.terms.title}
              </Link>
            </nav>
          </div>
        </div>
      </footer>

      {/* মোবাইলে ফুটারের বদলে ছোট, হালকা একটা সারি */}
      <FooterMobile label={t.footer.follow}>
        <div className="flex items-center gap-2">
          <span className="text-[11px] font-semibold text-dim">{t.footer.follow}</span>
          {socials.map(({ href, label, icon: Icon }) => (
            <a
              key={href}
              href={href}
              target="_blank"
              rel="noopener"
              aria-label={label}
              className="flex size-8 items-center justify-center rounded-md bg-hero text-white transition-colors hover:bg-fest-pine-mid active:scale-95"
            >
              <Icon size={15} />
            </a>
          ))}
        </div>
        <div className="flex gap-4 text-[11px] font-medium text-dim">
          <Link href={`${prefix}/privacy/`} className="hover:text-brand-text">
            {t.privacy.title}
          </Link>
          <Link href={`${prefix}/terms/`} className="hover:text-brand-text">
            {t.terms.title}
          </Link>
        </div>
      </FooterMobile>
    </>
  );
}
