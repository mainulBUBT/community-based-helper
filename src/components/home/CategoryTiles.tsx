import { Snowflake } from "lucide-react";
import Link from "@/components/ui/AppLink";
import type { Lang } from "@/lib/preferences";
import { i18nFor } from "@/i18n/site";
import { AllCategoriesIcon, CategoryIcon } from "@/components/product/CategoryIcon";
import type { CategoryTileData } from "@/types/home";
import { categoryPath } from "@/utils/url";
import { TrackedTileLink } from "./TrackedTileLink";

export function CategoryTiles({ tiles, total, lang }: { tiles: CategoryTileData[]; total: number; lang: Lang }) {
  const { t, num, prefix } = i18nFor(lang);
  return (
    <nav aria-label={t.home.categoryEyebrow} className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-2">
      {tiles.map((tile) => {
        const href = categoryPath(prefix, tile.slug);
        const className = `relative flex w-24 shrink-0 flex-col items-center gap-1.5 overflow-hidden rounded-md px-2 py-3 text-center shadow-md ring-2 ${tile.collection ? "bg-gradient-to-br from-gold-soft to-accent-soft ring-gold/40" : "bg-surface ring-line-soft"}`;
        const body = (
          <>
            {tile.collection && (
              <Snowflake size={48} aria-hidden="true" className="pointer-events-none absolute -right-2 -bottom-2 z-0 text-gold/20" />
            )}
            <span className={`relative z-10 flex size-11 items-center justify-center rounded-full ${tile.collection ? "bg-gold text-gold-ink" : "bg-brand-soft text-brand"}`}>
              <CategoryIcon name={tile.icon} size={20} />
            </span>
            <span className="relative z-10 text-[13px] leading-tight font-semibold">
              {lang === "en" ? tile.nameEn : tile.name}
            </span>
            <span className="relative z-10 text-[11px] font-bold text-dim">
              {t.home.models(num(tile.count))}
            </span>
          </>
        );
        return tile.collection ? (
          <TrackedTileLink key={tile.slug} href={href} path={href} className={className}>
            {body}
          </TrackedTileLink>
        ) : (
          <Link key={tile.slug} href={href} className={className}>
            {body}
          </Link>
        );
      })}
      <Link
        href={`${prefix}/search/`}
        className="flex w-24 shrink-0 flex-col items-center justify-center gap-1.5 rounded-md bg-surface px-2 py-3 text-center shadow-sm ring-1 ring-line-soft"
      >
        <span className="flex size-11 items-center justify-center rounded-full bg-surface-2 text-dim">
          <AllCategoriesIcon size={20} />
        </span>
        <span className="text-[13px] leading-tight font-semibold">
          {t.home.allCategories}
        </span>
        <span className="text-[11px] font-bold text-dim">
          {t.home.models(num(total))}
        </span>
      </Link>
    </nav>
  );
}
