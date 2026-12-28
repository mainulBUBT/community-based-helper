import type { SiteI18n } from "@/i18n/site";
import { formatTaka } from "@/utils/format";

export function ProductPrice({
  lowest,
  compareAt,
  i18n,
  size,
  showFrom = false,
  priceClassName = "text-base",
  align = "start",
  className = "",
}: {
  lowest: number | null;
  compareAt?: number | null;
  i18n: SiteI18n;
  size?: string | null;
  showFrom?: boolean;
  priceClassName?: string;
  align?: "start" | "end";
  className?: string;
}) {
  const { t, lang } = i18n;
  const hasCompare = Boolean(compareAt && lowest && compareAt > lowest);
  const showFromLabel = Boolean(showFrom && lowest && !hasCompare);
  const end = align === "end";

  return (
    <div className={`flex min-w-0 flex-wrap items-baseline gap-x-1.5 gap-y-0.5 ${end ? "sm:justify-end sm:text-right" : ""} ${className}`}>
      <span className="inline-flex items-baseline gap-1">
        {showFromLabel && lang === "en" && (
          <span className="text-xs font-medium text-dim">{t.home.priceFrom}</span>
        )}
        <span className={`shrink-0 leading-snug font-bold tracking-tight text-ink tabular-nums ${priceClassName}`}>
          {lowest ? formatTaka(lowest, lang) : t.product.noPrice}
        </span>
        {showFromLabel && lang === "bn" && (
          <span className="text-xs font-medium text-dim">{t.home.priceFrom}</span>
        )}
      </span>
      {hasCompare && (
        <span className="truncate text-xs leading-tight text-dim line-through tabular-nums">
          {formatTaka(compareAt!, lang)}
        </span>
      )}
      {size && <span className="text-xs font-semibold text-dim">{size}</span>}
    </div>
  );
}
