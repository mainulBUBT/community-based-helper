import { ChevronRight } from "lucide-react";
import type { SiteI18n } from "@/i18n/site";
import type { DiscountTiersData } from "@/types/home";

export function DiscountJumpBar({
  tiers,
  i18n,
}: {
  tiers: DiscountTiersData;
  i18n: SiteI18n;
}) {
  const { t, num } = i18n;
  const tier20Total = tiers.tier20Categories.reduce((sum, c) => sum + c.total, 0);

  const items = [
    {
      id: "deals-10",
      label: t.home.discountTiers.jump10,
      count: tiers.tier10.total,
      bar: "bg-brand",
      value: "text-brand-text",
      hover: "hover:bg-brand-soft/40",
    },
    {
      id: "deals-20",
      label: t.home.discountTiers.jump20,
      count: tier20Total,
      bar: "bg-gold",
      value: "text-gold-text",
      hover: "hover:bg-gold-soft/40",
    },
    {
      id: "deals-30",
      label: t.home.discountTiers.jump30,
      count: tiers.tier30.total,
      bar: "bg-accent",
      value: "text-accent",
      hover: "hover:bg-accent-soft/40",
    },
    {
      id: "deals-40",
      label: t.home.discountTiers.jump40,
      count: tiers.tier40.total,
      bar: "bg-sale",
      value: "text-sale",
      hover: "hover:bg-sale-soft/50",
    },
  ].filter((item) => item.count > 0);

  if (!items.length) return null;

  return (
    <nav
      aria-label={t.home.discountTiers.jumpLabel}
      className="overflow-hidden rounded-md border border-line bg-surface shadow-soft"
    >
      <div className="grid grid-cols-2 divide-x divide-y divide-line-soft md:grid-cols-4 md:divide-y-0">
        {items.map((item) => (
          <a
            key={item.id}
            href={`#${item.id}`}
            className={`group relative flex items-center justify-between gap-2 px-3.5 py-2.5 transition-colors md:px-4 md:py-3 ${item.hover}`}
          >
            <span
              aria-hidden="true"
              className={`absolute inset-y-0 left-0 w-[3px] ${item.bar}`}
            />
            <div className="flex min-w-0 flex-col gap-0.5 ps-1">
              <span className="truncate text-[12.5px] leading-tight font-bold text-ink tabular-nums md:text-[13px]">
                {item.label}
              </span>
              <span className={`text-[11px] leading-tight font-semibold tabular-nums ${item.value}`}>
                {t.home.discountTiers.jumpCount(num(item.count))}
              </span>
            </div>
            <ChevronRight
              size={15}
              aria-hidden="true"
              className="shrink-0 text-faint transition-transform group-hover:translate-x-0.5 group-hover:text-ink"
            />
          </a>
        ))}
      </div>
    </nav>
  );
}
