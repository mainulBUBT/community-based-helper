import Link from "next/link";
import { BrandIcon } from "@/components/ui/BrandIcon";
import { i18nFor } from "@/i18n/site";
import type { Lang } from "@/lib/preferences";
import type { HomeBrandData } from "@/types/home";
import { brandPath, brandSlug } from "@/utils/url";

const BRAND_COLORS: Record<string, [string, string]> = {
  apple: ["#1d1d1f", "#3a3a3c"],
  samsung: ["#1428a0", "#2563eb"],
  xiaomi: ["#ff6900", "#ea580c"],
  google: ["#1a73e8", "#0f766e"],
  adidas: ["#111827", "#374151"],
  hp: ["#0096d6", "#0369a1"],
  dell: ["#007db8", "#0284c7"],
  lenovo: ["#e2231a", "#b91c1c"],
  asus: ["#003366", "#1e3a8a"],
  huawei: ["#cf0a2c", "#9f1239"],
  oppo: ["#008943", "#047857"],
  vivo: ["#415fff", "#4f46e5"],
  oneplus: ["#eb0028", "#be123c"],
  realme: ["#f59e0b", "#d97706"],
  motorola: ["#0f172a", "#1e3a5f"],
  honor: ["#1b73e8", "#4f46e5"],
  jbl: ["#ff3300", "#ea580c"],
  anker: ["#00a7e1", "#0284c7"],
  "tp-link": ["#009999", "#0f766e"],
  maybelline: ["#18181b", "#9d174d"],
  cerave: ["#0077c8", "#0369a1"],
  cetaphil: ["#005a8b", "#0f766e"],
  cosrx: ["#334155", "#475569"],
  skin1004: ["#9c7a4c", "#785a32"],
  oraimo: ["#16a34a", "#059669"],
  tecno: ["#0050b3", "#1d4ed8"],
  infinix: ["#0f172a", "#334155"],
  parachute: ["#0066b3", "#0284c7"],
  pureit: ["#0284c7", "#0e7490"],
  himalaya: ["#006a5b", "#0f766e"],
  meril: ["#be185d", "#9d174d"],
  nothing: ["#18181b", "#27272a"],
  corsair: ["#1f2937", "#374151"],
  viewsonic: ["#990033", "#be123c"],
  "beauty-of-joseon": ["#7c6a58", "#57493d"],
  anua: ["#4d6b53", "#2f4534"],
  simple: ["#15803d", "#0f766e"],
  nivea: ["#0032a0", "#1d4ed8"],
};

const FALLBACK_COLORS: [string, string][] = [
  ["#0f766e", "#115e59"],
  ["#1d4ed8", "#1e40af"],
  ["#b45309", "#92400e"],
  ["#be123c", "#9f1239"],
  ["#4338ca", "#3730a3"],
  ["#0f172a", "#334155"],
];

function tileBackground(slug: string, idx: number) {
  const [from, to] = BRAND_COLORS[slug] ?? FALLBACK_COLORS[idx % FALLBACK_COLORS.length];
  return `linear-gradient(135deg, ${from}, ${to})`;
}

function BrandTile({
  item,
  index,
  lang,
  duplicate = false,
}: {
  item: HomeBrandData;
  index: number;
  lang: Lang;
  duplicate?: boolean;
}) {
  const { t, num, prefix } = i18nFor(lang);
  const subtitle =
    item.maxOff > 0 ? t.home.brandUpToOff(num(item.maxOff)) : t.home.models(num(item.count));

  return (
    <Link
      href={brandPath(prefix, item.name)}
      aria-hidden={duplicate || undefined}
      tabIndex={duplicate ? -1 : undefined}
      className="group flex w-[134px] shrink-0 flex-col gap-1.5 sm:w-[148px]"
    >
      <span
        style={{ background: tileBackground(item.slug, index) }}
        className="flex h-[74px] w-full items-center justify-center rounded-xl p-3 shadow-soft transition-[transform,box-shadow] group-hover:-translate-y-0.5 group-hover:shadow-lift sm:h-[80px]"
      >
        <span className="flex size-12 items-center justify-center rounded-lg bg-white p-1.5 shadow-sm">
          <BrandIcon brand={item.name} size={32} className="size-8" />
        </span>
      </span>
      <span className="flex min-w-0 flex-col px-0.5 text-left">
        <span className={`truncate text-[12.5px] leading-snug font-bold tabular-nums ${item.maxOff > 0 ? "text-gold-text" : "text-brand-text"}`}>
          {subtitle}
        </span>
        <span className="truncate text-[11.5px] leading-tight font-medium text-dim transition-colors group-hover:text-ink">
          {item.name}
        </span>
      </span>
    </Link>
  );
}

function MarqueeRow({
  items,
  lang,
  offset = 0,
  reverse = false,
}: {
  items: HomeBrandData[];
  lang: Lang;
  offset?: number;
  reverse?: boolean;
}) {
  if (!items.length) return null;
  const duration = `${Math.max(38, items.length * 3.4)}s`;
  return (
    <div
      className={`flex w-max gap-3.5 sm:gap-4 ${reverse ? "brand-marquee-reverse" : "brand-marquee"}`}
      style={{ animationDuration: duration }}
    >
      {items.map((item, idx) => (
        <BrandTile key={`a-${item.slug}`} item={item} index={offset + idx} lang={lang} />
      ))}
      {items.map((item, idx) => (
        <BrandTile key={`b-${item.slug}`} item={item} index={offset + idx} lang={lang} duplicate />
      ))}
    </div>
  );
}

export function BrandMarquee({
  brands,
  brandCards,
  lang,
}: {
  brands: string[];
  brandCards?: HomeBrandData[];
  lang: Lang;
}) {
  const items: HomeBrandData[] =
    brandCards?.length
      ? brandCards
      : brands.map((name) => ({ slug: brandSlug(name), name, count: 0, maxOff: 0 }));
  const mid = Math.ceil(items.length / 2);
  const rowOne = items.slice(0, mid);
  const rowTwo = items.slice(mid);
  return (
    <div className="brand-marquee-space flex flex-col gap-4 overflow-hidden py-1 sm:gap-5">
      <MarqueeRow items={rowOne} lang={lang} />
      {rowTwo.length > 0 && <MarqueeRow items={rowTwo} lang={lang} offset={mid} reverse />}
    </div>
  );
}
