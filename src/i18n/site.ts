import type { Lang } from "@/lib/preferences";
import { toBnDigits } from "@/utils/format";
import { bn, type Messages } from "./bn";
import { en } from "./en";

export interface SiteI18n {
  lang: Lang;
  t: Messages;
  num: (value: string | number) => string;
  prefix: string;
}

export const messagesFor = (lang: Lang): Messages => (lang === "en" ? en : bn);

export const prefixFor = (lang: Lang) => (lang === "en" ? "/en" : "");

export const numFor = (lang: Lang) => (value: string | number) => (lang === "bn" ? toBnDigits(value) : String(value));

export const i18nFor = (lang: Lang): SiteI18n => ({
  lang,
  t: messagesFor(lang),
  num: numFor(lang),
  prefix: prefixFor(lang),
});
