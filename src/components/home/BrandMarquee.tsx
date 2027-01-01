import { ArrowUpRight } from "lucide-react";
import Link from "@/components/ui/Link";
import { BrandIcon } from "@/components/ui/BrandIcon";
import { i18nFor } from "@/i18n/site";
import type { Lang } from "@/lib/preferences";
import type { HomeBrandData } from "@/types/home";
import { brandPath, brandSlug } from "@/utils/url";

function BrandTile({
  item,
  prefix,
  num,
}: {
  item: HomeBrandData;
  prefix: string;
  num: (n: number | string) => string;
}) {
  return (
    <Link
      href={brandPath(prefix, item.name)}
      className="group inline-flex h-10 shrink-0 items-center gap-2 rounded-full bg-surface px-3 text-[13px] font-semibold whitespace-nowrap text-ink shadow-soft transition-[box-shadow,transform,color] duration-150 hover:-translate-y-px hover:text-brand-text hover:shadow-lift sm:h-11 sm:px-3.5"
    >
      <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-white p-0.5">
        <BrandIcon brand={item.name} size={18} className="size-[18px]" />
      </span>
      <span>{item.name}</span>
      {item.maxOff > 0 && (
        <span className="shrink-0 rounded-full bg-sale-soft px-1.5 py-0.5 text-[11px] leading-none font-bold text-sale tabular-nums">
          −{num(item.maxOff)}%
        </span>
      )}
      <ArrowUpRight
        size={13}
        aria-hidden="true"
        className="shrink-0 text-dim transition-[transform,color] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-brand-text"
      />
    </Link>
  );
}

function MarqueeRow({
  items,
  prefix,
  num,
  reverse = false,
}: {
  items: HomeBrandData[];
  prefix: string;
  num: (n: number | string) => string;
  reverse?: boolean;
}) {
  // দুই কপিই যথেষ্ট: -50% সরলে দ্বিতীয় কপি ঠিক প্রথমটার জায়গায় আসে; গতি ব্র্যান্ডের সংখ্যা ধরে একই থাকে
  const loop = [...items, ...items];
  return (
    <div
      className="brand-marquee flex w-max gap-2.5 sm:gap-3"
      style={{
        animationDuration: `${Math.max(42, items.length * 4)}s`,
        animationDirection: reverse ? "reverse" : "normal",
      }}
    >
      {loop.map((item, i) => (
        <BrandTile key={`${item.slug}-${i}`} item={item} prefix={prefix} num={num} />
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
  const { prefix, num } = i18nFor(lang);
  const items: HomeBrandData[] = brandCards?.length
    ? brandCards
    : brands.map((name) => ({ slug: brandSlug(name), name, count: 0, maxOff: 0 }));
  if (!items.length) return null;

  const twoRows = items.length >= 6;
  const rowA = twoRows ? items.filter((_, i) => i % 2 === 0) : items;
  const rowB = twoRows ? items.filter((_, i) => i % 2 === 1) : [];

  return (
    <div className="brand-marquee-space flex flex-col gap-2.5 overflow-hidden sm:gap-3">
      <MarqueeRow items={rowA} prefix={prefix} num={num} />
      {twoRows && <MarqueeRow items={rowB} prefix={prefix} num={num} reverse />}
    </div>
  );
}
