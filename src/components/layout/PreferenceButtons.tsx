"use client";

import { Languages, Moon, Sun } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useSyncExternalStore } from "react";
import { useI18n } from "@/hooks/useI18n";
import { otherLanguagePath } from "@/utils/locale-path";
import { setLang, setTheme, themeStore, type ThemeChoice } from "@/lib/preferences";


const button = "flex size-9 shrink-0 items-center justify-center rounded-md border border-line bg-surface text-ink transition-colors hover:border-brand/60 hover:bg-surface-2 hover:text-brand-text";

export function ThemeButton() {
  const { t } = useI18n();
  const theme = useSyncExternalStore(themeStore.subscribe, themeStore.get, (): ThemeChoice => "light");
  const next = theme === "light" ? "dark" : "light";
  const Icon = next === "dark" ? Moon : Sun;
  return (
    <button type="button" onClick={() => setTheme(next)} aria-label={t.common.theme[next]} title={t.common.theme[next]} className={button}>
      <Icon size={17} aria-hidden="true" />
    </button>
  );
}

export function LanguageButton() {
  const { t, prefix } = useI18n();
  const pathname = usePathname();
  const router = useRouter();
  const next = prefix ? "bn" : "en";
  const href = otherLanguagePath(pathname, !prefix);
  return (
    <Link
      href={href}
      onClick={(event) => {
        event.preventDefault();
        setLang(next);
        router.push(`${href}${window.location.search}`);
      }}
      aria-label={t.common.languageLabel}
      title={t.common.language}
      lang={next}
      className={`${button} h-9 w-[62px] gap-1.5 px-2 text-[12px] font-bold whitespace-nowrap`}
    >
      <Languages size={15} aria-hidden="true" />
      <span>{next.toUpperCase()}</span>
    </Link>
  );
}
