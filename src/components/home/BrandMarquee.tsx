import Link from "@/components/ui/AppLink";
import { BrandIcon } from "@/components/ui/BrandIcon";
import { i18nFor } from "@/i18n/site";
import type { Lang } from "@/lib/preferences";
import { brandPath } from "@/utils/url";

function BrandTile({ brand, prefix }: { brand: string; prefix: string }) {
  return (
    <Link
      href={brandPath(prefix, brand)}
      className="group flex h-14 w-40 shrink-0 items-center justify-center gap-2.5 rounded-md border border-line bg-surface text-[15px] font-bold tracking-tight text-dim transition-colors hover:border-brand hover:text-brand"
    >
      <BrandIcon brand={brand} size={24} className="size-6" />
      {brand}
    </Link>
  );
}

export function BrandMarquee({ brands, lang }: { brands: string[]; lang: Lang }) {
  const { prefix } = i18nFor(lang);
  // দুই কপিই যথেষ্ট: -50% সরলে দ্বিতীয় কপি ঠিক প্রথমটার জায়গায় আসে; গতি ব্র্যান্ডের সংখ্যা ধরে একই থাকে
  const loop = [...brands, ...brands];
  return (
    <div className="brand-marquee-space overflow-hidden">
      <div className="brand-marquee flex w-max gap-3" style={{ animationDuration: `${Math.max(40, brands.length * 2)}s` }}>
        {loop.map((brand, i) => (
          <BrandTile key={`${brand}-${i}`} brand={brand} prefix={prefix} />
        ))}
      </div>
    </div>
  );
}
