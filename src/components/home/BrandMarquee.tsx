import { Sparkles } from "lucide-react";
import Link from "next/link";
import { BrandIcon } from "@/components/ui/BrandIcon";
import { i18nFor } from "@/i18n/site";
import type { Lang } from "@/lib/preferences";
import type { HomeBrandData } from "@/types/home";
import { brandPath, brandSlug } from "@/utils/url";

function BrandTile({
  item,
  prefix,
  num,
  modelLabel,
}: {
  item: HomeBrandData;
  prefix: string;
  num: (n: number | string) => string;
  modelLabel: string;
}) {
  const highDrop = item.maxOff >= 40;
  return (
    <Link
      href={brandPath(prefix, item.name)}
      className={`group relative flex h-[96px] w-[144px] shrink-0 flex-col items-center justify-center gap-1 rounded-md border px-2.5 pt-3 pb-2 text-center shadow-soft transition-[border-color,box-shadow,transform] duration-150 hover:-translate-y-0.5 hover:shadow-lift sm:h-[106px] sm:w-[162px] sm:gap-1.5 ${
        highDrop
          ? "border-fest-sun/75 bg-fest-card-top hover:border-fest-sun"
          : "border-line bg-surface hover:border-brand/55"
      }`}
    >
      {item.maxOff > 0 && (
        <span className="absolute top-1.5 right-1.5 rounded-xs bg-sale-soft px-1.5 py-0.5 text-[9.5px] leading-none font-bold text-sale ring-1 ring-sale/25 tabular-nums sm:text-[10px]">
          −{num(item.maxOff)}%
        </span>
      )}
      <span className="flex size-9 shrink-0 items-center justify-center rounded-sm bg-white p-1.5 ring-1 ring-line-soft transition-transform duration-150 group-hover:scale-105 sm:size-10">
        <BrandIcon brand={item.name} size={22} className="size-[22px]" />
      </span>
      <span className="flex w-full min-w-0 flex-col gap-0.5">
        <span className="truncate text-[12.5px] leading-tight font-bold text-ink transition-colors group-hover:text-brand-text sm:text-[13px]">
          {item.name}
        </span>
        {item.count > 0 && (
          <span className="truncate text-[10px] leading-tight font-medium text-dim tabular-nums">
            {modelLabel}
          </span>
        )}
      </span>
    </Link>
  );
}

function MarqueeRow({
  items,
  reverse = false,
  prefix,
  num,
  models,
}: {
  items: HomeBrandData[];
  reverse?: boolean;
  prefix: string;
  num: (n: number | string) => string;
  models: (n: string) => string;
}) {
  // দুই কপিই যথেষ্ট: -50% সরলে দ্বিতীয় কপি ঠিক প্রথমটার জায়গায় আসে; গতি ব্র্যান্ডের সংখ্যা ধরে একই থাকে
  const loop = [...items, ...items];
  return (
    <div
      className={`${reverse ? "brand-marquee-reverse" : "brand-marquee"} flex w-max gap-2.5 sm:gap-3`}
      style={{ animationDuration: `${Math.max(38, items.length * 4.5)}s` }}
    >
      {loop.map((item, i) => (
        <BrandTile
          key={`${item.slug}-${i}`}
          item={item}
          prefix={prefix}
          num={num}
          modelLabel={models(num(item.count))}
        />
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
  const { t, prefix, num } = i18nFor(lang);
  const items: HomeBrandData[] = brandCards?.length
    ? brandCards
    : brands.map((name) => ({ slug: brandSlug(name), name, count: 0, maxOff: 0 }));
  if (!items.length) return null;

  const maxOff = Math.max(...items.map((item) => item.maxOff), 0);
  const twoRows = items.length >= 6;
  const rowA = twoRows ? items.filter((_, i) => i % 2 === 0) : items;
  const rowB = twoRows ? items.filter((_, i) => i % 2 === 1) : [];

  return (
    <section className="relative isolate overflow-hidden rounded-lg border border-line bg-surface shadow-soft">
      <div
        className="px-4 pt-6 pb-10 text-center sm:px-5 sm:pt-7 sm:pb-12 md:px-6"
        style={{
          backgroundImage:
            "linear-gradient(180deg, var(--color-fest-gold) 0%, var(--color-fest-gold) 52%, var(--color-fest-gold-mid) 74%, var(--color-surface) 100%)",
        }}
      >
        <div className="flex flex-col items-center gap-2">
          <div className="flex items-center justify-center gap-3">
            <span className="h-px w-7 bg-fest-sun/55 sm:w-12" aria-hidden="true" />
            <span className="inline-flex items-center gap-1.5 text-[10.5px] leading-none font-bold text-fest-sun sm:text-[11px] uppercase">
              <Sparkles size={12} aria-hidden="true" />
              <span className={lang === "en" ? "tracking-[0.14em]" : ""}>
                {maxOff > 0 ? t.home.brandUpToOff(num(maxOff)) : t.home.models(num(items.length))}
              </span>
              <span className="text-white/40" aria-hidden="true">·</span>
              <span className="rounded-xs bg-white/10 px-1.5 py-0.5 text-[10px] font-bold text-fest-cream tabular-nums">
                {num(items.length)}
              </span>
            </span>
            <span className="h-px w-7 bg-fest-sun/55 sm:w-12" aria-hidden="true" />
          </div>

          <h2
            className={`text-[21px] leading-[1.22] font-bold text-fest-cream sm:text-[26px] md:text-[30px] ${
              lang === "en" ? "tracking-[-0.015em]" : ""
            }`}
          >
            {t.home.brands}
          </h2>

          <p className="max-w-[52ch] text-[12px] leading-relaxed text-white/85 sm:text-[13px] md:text-[13.5px]">
            {t.home.brandsSub}
          </p>
        </div>
      </div>

      <div className="px-3 pb-4 sm:px-4 sm:pb-5 md:px-5 md:pb-6">
        <div className="brand-marquee-space flex flex-col gap-2.5 overflow-hidden sm:gap-3">
          <MarqueeRow items={rowA} prefix={prefix} num={num} models={t.home.models} />
          {twoRows && (
            <MarqueeRow items={rowB} reverse prefix={prefix} num={num} models={t.home.models} />
          )}
        </div>
      </div>
    </section>
  );
}
