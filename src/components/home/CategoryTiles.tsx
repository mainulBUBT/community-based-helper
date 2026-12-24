import { Snowflake } from "lucide-react";
import Link from "next/link";
import type { Lang } from "@/lib/preferences";
import { i18nFor } from "@/i18n/site";
import { AllCategoriesIcon, CategoryIcon } from "@/components/product/CategoryIcon";
import type { CategoryTileData } from "@/types/home";
import { categoryPath } from "@/utils/url";
import { ScrollableTabs } from "./ScrollableTabs";
import { TrackedTileLink } from "./TrackedTileLink";

export function CategoryTiles({ tiles, total, lang }: { tiles: CategoryTileData[]; total: number; lang: Lang }) {
  const { t, num, prefix } = i18nFor(lang);
  return (
    <nav aria-label={t.home.categoryEyebrow}>
      <ScrollableTabs trackClassName="items-stretch gap-2.5 py-1">
        {tiles.map((tile) => {
          const href = categoryPath(prefix, tile.slug);
          const className = `group relative flex w-[96px] shrink-0 flex-col items-center justify-center gap-1.5 overflow-hidden rounded-md border px-2 py-2.5 text-center shadow-soft transition-[border-color,box-shadow,transform] duration-150 hover:-translate-y-px hover:shadow-lift sm:w-[106px] sm:px-2.5 sm:py-3 ${
            tile.collection
              ? "border-fest-sun/70 bg-fest-card-top hover:border-fest-sun"
              : "border-line bg-surface hover:border-brand/55"
          }`;
          const body = (
            <>
              {tile.collection && (
                <Snowflake size={44} aria-hidden="true" className="pointer-events-none absolute -right-2 -bottom-2 z-0 text-fest-sun/25" />
              )}
              <span
                className={`relative z-10 flex size-11 items-center justify-center rounded-md transition-colors ${
                  tile.collection
                    ? "bg-fest-sun text-fest-sun-ink shadow-soft"
                    : "bg-brand-soft text-brand-text group-hover:bg-fest-pine group-hover:text-fest-sun"
                }`}
              >
                <CategoryIcon name={tile.icon} size={20} />
              </span>
              <span className="relative z-10 flex flex-col items-center gap-0.5">
                <span className="line-clamp-2 w-full text-[12.5px] leading-tight font-semibold text-ink">
                  {lang === "en" ? tile.nameEn : tile.name}
                </span>
                <span className="text-[11px] font-medium text-dim tabular-nums">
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
          className="group flex w-[96px] shrink-0 flex-col items-center justify-center gap-1.5 rounded-md border border-dashed border-line bg-surface px-2 py-2.5 text-center shadow-soft transition-[border-color,box-shadow,transform] duration-150 hover:-translate-y-px hover:border-brand/55 hover:shadow-lift sm:w-[106px] sm:px-2.5 sm:py-3"
        >
          <span className="flex size-11 items-center justify-center rounded-md bg-surface-2 text-dim transition-colors group-hover:bg-brand-soft group-hover:text-brand-text">
            <AllCategoriesIcon size={20} />
          </span>
          <span className="flex flex-col items-center gap-0.5">
            <span className="text-[12.5px] leading-tight font-semibold text-ink">
              {t.home.allCategories}
            </span>
            <span className="text-[11px] font-medium text-dim tabular-nums">
              {t.home.models(num(total))}
            </span>
          </span>
        </Link>
      </ScrollableTabs>
    </nav>
  );
}
