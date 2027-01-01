import { ArrowRight, ChevronRight, Tag } from "lucide-react";
import Link from "@/components/ui/Link";
import { useId, type ReactNode } from "react";
import { CategoryIcon } from "@/components/product/CategoryIcon";
import type { Lang } from "@/lib/preferences";

export function Shelf({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <section className={`flex flex-col gap-4 rounded-md bg-surface p-4 shadow-sm ring-1 ring-line-soft md:p-6 ${className}`}>
      {children}
    </section>
  );
}

export function SectionEyebrow({ children }: { children: ReactNode }) {
  return (
    <span className="flex items-center gap-2 text-[11.5px] font-bold tracking-[0.06em] text-accent uppercase sm:text-xs">
      <span className="h-0.5 w-3.5 rounded-full bg-accent" aria-hidden="true" />
      {children}
    </span>
  );
}

export type ShelfArtVariant = "drop" | "spotlight" | "tag" | "category" | "history";

const CORNER_MASK =
  "radial-gradient(ellipse 100% 100% at 100% 0%, black 0%, rgb(0 0 0 / 0.85) 52%, transparent 92%)";

export function ShelfCornerArt({
  variant,
  icon,
}: {
  variant: ShelfArtVariant;
  icon?: string;
}) {
  const dropFadeId = useId();
  return (
    <div
      aria-hidden="true"
      style={{ maskImage: CORNER_MASK, WebkitMaskImage: CORNER_MASK }}
      className="pointer-events-none absolute top-0 right-0 z-0 h-28 w-56 overflow-hidden sm:h-32 sm:w-72"
    >
      {variant === "drop" && (
        <>
          <span className="absolute inset-0 bg-gradient-to-bl from-gold/[0.18] via-gold/[0.06] to-transparent" />
          <svg
            viewBox="0 0 240 120"
            fill="none"
            className="absolute top-0 right-0 h-full w-full text-gold/[0.45]"
          >
            <defs>
              <linearGradient id={dropFadeId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="currentColor" stopOpacity="0.34" />
                <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path
              d="M42 20C78 20 92 48 124 44C156 40 172 68 214 78V120H42Z"
              fill={`url(#${dropFadeId})`}
            />
            <path
              d="M42 20C78 20 92 48 124 44C156 40 172 68 214 78"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <path
              d="M200 79L215 78L207 65"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </>
      )}

      {variant === "spotlight" && (
        <>
          <span className="absolute inset-0 bg-gradient-to-bl from-brand/[0.15] via-brand/[0.05] to-transparent" />
          <div className="absolute top-3 right-5 flex items-end gap-2.5 sm:right-7">
            <span className="h-12 w-5 rounded-t-md bg-gradient-to-b from-brand/[0.24] to-transparent sm:h-14 sm:w-6" />
            <span className="h-16 w-5 rounded-t-md bg-gradient-to-b from-brand/[0.32] to-transparent sm:h-20 sm:w-6" />
            <span className="h-22 w-5 rounded-t-md bg-gradient-to-b from-brand/[0.40] to-transparent sm:h-26 sm:w-6" />
          </div>
          <svg
            viewBox="0 0 24 24"
            fill="currentColor"
            className="absolute top-4 right-24 size-4.5 text-brand/[0.35] sm:right-28"
          >
            <path d="M12 1l2.4 8.6L23 12l-8.6 2.4L12 23l-2.4-8.6L1 12l8.6-2.4L12 1z" />
          </svg>
        </>
      )}

      {variant === "tag" && (
        <>
          <span className="absolute inset-0 bg-gradient-to-bl from-sale/[0.16] via-gold/[0.08] to-transparent" />
          <span
            className="absolute inset-0"
            style={{
              backgroundImage:
                "repeating-linear-gradient(-45deg, color-mix(in srgb, var(--color-sale) 9%, transparent) 0 1px, transparent 1px 11px)",
            }}
          />
          <div className="absolute -top-3 right-2 -rotate-12 text-sale/[0.34] sm:right-4">
            <Tag size={104} strokeWidth={1.6} aria-hidden="true" />
          </div>
        </>
      )}

      {variant === "category" && (
        <>
          <span className="absolute inset-0 bg-gradient-to-bl from-accent/[0.14] via-accent/[0.05] to-transparent" />
          <div className="absolute -top-3 right-2 -rotate-12 text-accent/[0.28] sm:right-4">
            <CategoryIcon name={icon ?? "package"} size={108} strokeWidth={1.6} />
          </div>
        </>
      )}

      {variant === "history" && (
        <>
          <span className="absolute inset-0 bg-gradient-to-bl from-brand/[0.15] via-brand/[0.04] to-transparent" />
          <span className="absolute top-3 right-14 h-20 w-16 -rotate-12 rounded-md border border-brand/[0.20] bg-gradient-to-b from-brand/[0.22] to-transparent" />
          <span className="absolute top-5 right-4 h-20 w-16 rotate-6 rounded-md border border-brand/[0.25] bg-gradient-to-b from-brand/[0.30] to-transparent" />
        </>
      )}
    </div>
  );
}

export function ShelfHeader({
  eyebrow,
  title,
  lang,
  action,
  className = "border-line-soft/70",
}: {
  eyebrow: ReactNode;
  title: ReactNode;
  lang: Lang;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div className={`relative z-10 flex flex-wrap items-center justify-between gap-x-3 gap-y-2 border-b pb-2.5 ${className}`}>
      <div className="flex min-w-0 flex-1 flex-col items-start gap-1.5">
        <SectionEyebrow>{eyebrow}</SectionEyebrow>
        <h2
          className={`leading-snug font-bold text-ink ${
            lang === "en"
              ? "text-[15.5px] tracking-[0.04em] uppercase sm:text-[17px] md:text-[19px]"
              : "text-[17px] sm:text-[19px] md:text-[22px]"
          }`}
        >
          {title}
        </h2>
      </div>
      {action}
    </div>
  );
}

export function ShelfActionLink({
  href,
  label,
  className = "bg-brand-soft/75",
}: {
  href: string;
  label: string;
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={`inline-flex h-9 shrink-0 items-center gap-1 rounded-md border-[1.5px] border-brand/65 px-3 text-[13px] font-semibold whitespace-nowrap text-brand-text shadow-soft transition-colors hover:border-brand hover:bg-brand-soft sm:px-3.5 sm:text-sm ${className}`}
    >
      <span>{label}</span>
      <ChevronRight size={15} aria-hidden="true" />
    </Link>
  );
}

export function HorizontalCardMeta({
  kicker,
  title,
  footer,
  price,
  offPct = 0,
  offLabel,
}: {
  kicker: ReactNode;
  title: ReactNode;
  footer: ReactNode;
  price: ReactNode;
  offPct?: number;
  offLabel?: string;
}) {
  return (
    <div className="@container min-w-0 flex-1">
      <div className="flex min-w-0 flex-col gap-1 @min-[310px]:grid @min-[310px]:grid-cols-[minmax(0,1fr)_auto] @min-[310px]:items-center @min-[310px]:gap-x-4 @min-[310px]:gap-y-1">
        <div className="flex min-w-0 items-center justify-between gap-2 @min-[310px]:col-start-1 @min-[310px]:row-start-1">
          <span className="min-w-0 truncate">{kicker}</span>
          {offPct > 0 && offLabel && (
            <span className="shrink-0 rounded-xs bg-sale-soft px-2 py-0.5 text-xs leading-none font-bold text-sale ring-1 ring-sale/25 tabular-nums @min-[310px]:hidden">
              {offLabel}
            </span>
          )}
        </div>

        <div className="min-w-0 @min-[310px]:col-start-1 @min-[310px]:row-start-2">{title}</div>

        {(price || (offPct > 0 && offLabel)) && (
          <div className="pt-0.5 @min-[310px]:col-start-2 @min-[310px]:row-span-3 @min-[310px]:row-start-1 @min-[310px]:flex @min-[310px]:flex-col @min-[310px]:items-end @min-[310px]:gap-1 @min-[310px]:pt-0 @min-[310px]:text-right">
            {offPct > 0 && offLabel && (
              <span className="hidden shrink-0 rounded-xs bg-sale-soft px-2 py-0.5 text-xs leading-none font-bold text-sale ring-1 ring-sale/25 tabular-nums @min-[310px]:inline-flex">
                {offLabel}
              </span>
            )}
            {price}
          </div>
        )}

        <div className="pt-0.5 @min-[310px]:col-start-1 @min-[310px]:row-start-3">{footer}</div>
      </div>
    </div>
  );
}

export function SeeAllCard({
  href,
  label,
  subtitle,
  compact = false,
  className = "",
}: {
  href: string;
  label: string;
  subtitle: string;
  compact?: boolean;
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={`group flex h-full min-w-0 items-center justify-center rounded-sm border border-dashed border-brand/35 bg-brand-soft/35 p-4 text-center transition-[border-color,background-color,box-shadow,transform] duration-150 hover:-translate-y-0.5 hover:border-brand hover:bg-brand-soft/65 hover:shadow-lift ${
        compact
          ? "min-h-[104px] flex-row gap-3 text-left lg:flex-col lg:gap-2.5 lg:text-center"
          : "min-h-[190px] flex-col gap-2.5 sm:min-h-[220px]"
      } ${className}`}
    >
      <span className="flex size-11 items-center justify-center rounded-full bg-brand text-brand-ink shadow-soft transition-transform duration-150 group-hover:scale-105 sm:size-12">
        <ArrowRight size={20} aria-hidden="true" />
      </span>
      <span className={`flex min-w-0 flex-col gap-1 ${compact ? "items-start lg:items-center" : "items-center"}`}>
        <span className="text-[14px] font-bold text-brand-text sm:text-[14.5px]">
          {label}
        </span>
        <span className="line-clamp-2 text-[12px] font-medium text-dim">
          {subtitle}
        </span>
      </span>
    </Link>
  );
}
