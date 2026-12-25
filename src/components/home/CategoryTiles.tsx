import { Snowflake } from "lucide-react";
import Link from "next/link";
import type { Lang } from "@/lib/preferences";
import { i18nFor } from "@/i18n/site";
import { AllCategoriesIcon, CategoryIcon } from "@/components/product/CategoryIcon";
import type { CategoryTileData } from "@/types/home";
import { categoryPath } from "@/utils/url";
import { ScrollableRow } from "./ScrollableRow";
import { TrackedTileLink } from "./TrackedTileLink";

export function CategoryTiles({ tiles, total, lang }: { tiles: CategoryTileData[]; total: number; lang: Lang }) {
  const { t, num, prefix } = i18nFor(lang);
  return (
    <nav aria-label={t.home.categoryEyebrow}>
      <ScrollableRow className="gap-2 py-1">
        {tiles.map((tile) => {
          const href = categoryPath(prefix, tile.slug);
          const className = `group relative flex w-[92px] shrink-0 flex-col items-center gap-1 overflow-hidden rounded-md border px-1.5 py-2.5 text-center shadow-sm transition-[border-color,box-shadow,transform] duration-150 hover:-translate-y-px hover:shadow-lift sm:w-[104px] sm:px-2 ${
            tile.collection
              ? "border-gold/50 bg-gradient-to-br from-gold-soft to-accent-soft hover:border-gold"
              : "border-line bg-surface hover:border-brand/45"
          }`;
          const body = (
            <>
              {tile.collection && (
                <Snowflake size={44} aria-hidden="true" className="pointer-events-none absolute -right-2 -bottom-2 z-0 text-gold/20" />
              )}
              <span
                className={`relative z-10 flex size-10 items-center justify-center rounded-full transition-colors ${
                  tile.collection
                    ? "bg-gold text-gold-ink"
                    : "bg-brand-soft text-brand-text group-hover:bg-brand group-hover:text-brand-ink"
                }`}
              >
                <CategoryIcon name={tile.icon} size={19} />
              </span>
              <span className="relative z-10 flex flex-col items-center gap-0.5 pt-0.5">
                <span className="text-[12px] leading-tight font-semibold text-ink sm:text-[12.5px]">
                  {lang === "en" ? tile.nameEn : tile.name}
                </span>
                <span className="text-[11px] leading-tight font-medium text-dim tabular-nums">
                  {t.home.models(num(tile.count))}
                </span>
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
          className="group flex w-[92px] shrink-0 flex-col items-center justify-center gap-1 rounded-md border border-dashed border-line bg-surface px-1.5 py-2.5 text-center shadow-sm transition-[border-color,transform] duration-150 hover:-translate-y-px hover:border-brand/50 sm:w-[104px] sm:px-2"
        >
          <span className="flex size-10 items-center justify-center rounded-full bg-surface-2 text-dim transition-colors group-hover:bg-brand-soft group-hover:text-brand-text">
            <AllCategoriesIcon size={19} />
          </span>
          <span className="flex flex-col items-center gap-0.5 pt-0.5">
            <span className="text-[12px] leading-tight font-semibold text-ink sm:text-[12.5px]">
              {t.home.allCategories}
            </span>
            <span className="text-[11px] leading-tight font-medium text-dim tabular-nums">
              {t.home.models(num(total))}
            </span>
          </span>
        </Link>
      </ScrollableRow>
    </nav>
  );
}
