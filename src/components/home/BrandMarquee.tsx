import Link from "next/link";
import { BrandIcon } from "@/components/ui/BrandIcon";
import { i18nFor } from "@/i18n/site";
import type { Lang } from "@/lib/preferences";
import type { HomeBrandData } from "@/types/home";
import { brandPath, brandSlug } from "@/utils/url";

function BrandTile({ item, prefix, num }: { item: HomeBrandData; prefix: string; num: (n: number | string) => string }) {
  return (
    <Link
      href={brandPath(prefix, item.name)}
      className="group flex h-12 w-auto min-w-[140px] shrink-0 items-center justify-center gap-2 rounded-md border border-line bg-surface px-3 text-[13px] font-bold tracking-tight text-dim transition-colors hover:border-brand hover:text-brand sm:h-14 sm:min-w-[152px] sm:px-3.5 sm:text-[14.5px]"
    >
      <BrandIcon brand={item.name} size={24} className="size-6" />
      <span className="truncate">{item.name}</span>
      {item.maxOff > 0 && (
        <span className="shrink-0 rounded-xs bg-sale-soft px-1.5 py-0.5 text-[10px] leading-none font-bold text-sale tabular-nums">
          −{num(item.maxOff)}%
        </span>
      )}
    </Link>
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
  // দুই কপিই যথেষ্ট: -50% সরলে দ্বিতীয় কপি ঠিক প্রথমটার জায়গায় আসে; গতি ব্র্যান্ডের সংখ্যা ধরে একই থাকে
  const loop = [...items, ...items];
  return (
    <div className="brand-marquee-space overflow-hidden">
      <div className="brand-marquee flex w-max gap-3" style={{ animationDuration: `${Math.max(40, items.length * 2.4)}s` }}>
        {loop.map((item, i) => (
          <BrandTile key={`${item.slug}-${i}`} item={item} prefix={prefix} num={num} />
        ))}
      </div>
    </div>
  );
}
