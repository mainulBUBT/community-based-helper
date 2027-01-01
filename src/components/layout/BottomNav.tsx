"use client";

import { Bookmark, GitCompareArrows, House, Search, Store, type LucideIcon } from "lucide-react";
import Link from "@/components/ui/Link";
import { usePathname } from "next/navigation";
import type { Messages } from "@/i18n/bn";
import { i18nFor } from "@/i18n/site";
import type { Lang } from "@/lib/preferences";

const NAV: { href: string; key: keyof Messages["nav"]; icon: LucideIcon }[] = [
  { href: "/", key: "home", icon: House },
  { href: "/search/", key: "search", icon: Search },
  { href: "/compare/", key: "compare", icon: GitCompareArrows },
  { href: "/sellers/", key: "sellers", icon: Store },
  { href: "/saved/", key: "saved", icon: Bookmark },
];

const trimSlash = (path: string) => path.replace(/\/+$/, "") || "/";
const stripEn = (path: string) => path.replace(/^\/en(?=\/|$)/, "") || "/";

export function BottomNav({ lang }: { lang: Lang }) {
  const { t, prefix } = i18nFor(lang);
  const current = trimSlash(stripEn(usePathname()));
  const isActive = (href: string) =>
    trimSlash(href) === "/"
      ? current === "/"
      : current.startsWith(trimSlash(href));

  return (
    <nav
      aria-label={t.nav.menu}
      className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-line bg-surface pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      {NAV.map(({ href, key, icon: Icon }) => {
        const active = isActive(href);
        if (key === "compare") {
          return (
            <Link
              key={href}
              href={`${prefix}${href}`}
              aria-current={active ? "page" : undefined}
              className="flex h-16 flex-col items-center justify-end gap-1 pb-2 text-[11px] font-bold text-brand-text"
            >
              <span className="-mt-7 flex size-13 items-center justify-center rounded-full border-4 border-surface bg-brand text-brand-ink shadow-lg transition-colors hover:bg-brand-hover">
                <Icon size={24} strokeWidth={2.2} aria-hidden="true" />
              </span>
              {t.nav[key]}
            </Link>
          );
        }
        return (
          <Link
            key={href}
            href={`${prefix}${href}`}
            aria-current={active ? "page" : undefined}
            className={`flex h-16 flex-col items-center justify-center gap-1 text-[11px] font-semibold ${active ? "text-brand-text" : "text-dim"}`}
          >
            <Icon size={21} aria-hidden="true" />
            {t.nav[key]}
          </Link>
        );
      })}
    </nav>
  );
}
