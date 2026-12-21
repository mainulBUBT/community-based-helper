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
      id: "deals-40",
      label: t.home.discountTiers.jump40,
      count: tiers.tier40.total,
      bar: "bg-[#be123c]",
      countText: "text-sale",
      iconWrap: "bg-sale-soft text-sale group-hover:bg-[#be123c] group-hover:text-white",
      hoverBg: "hover:bg-sale-soft/35",
    },
    {
      id: "deals-30",
      label: t.home.discountTiers.jump30,
      count: tiers.tier30.total,
      bar: "bg-[#c2410c]",
      countText: "text-accent",
      iconWrap: "bg-accent-soft text-accent group-hover:bg-[#c2410c] group-hover:text-white",
      hoverBg: "hover:bg-accent-soft/30",
    },
    {
      id: "deals-20",
      label: t.home.discountTiers.jump20,
      count: tier20Total,
      bar: "bg-[#b45309]",
      countText: "text-gold-text",
      iconWrap: "bg-gold-soft text-gold-text group-hover:bg-[#b45309] group-hover:text-white",
      hoverBg: "hover:bg-gold-soft/30",
    },
    {
      id: "deals-10",
      label: t.home.discountTiers.jump10,
      count: tiers.tier10.total,
      bar: "bg-[#0f766e]",
      countText: "text-brand-text",
      iconWrap: "bg-brand-soft text-brand-text group-hover:bg-[#0f766e] group-hover:text-white",
      hoverBg: "hover:bg-brand-soft/30",
    },
  ].filter((item) => item.count > 0);

  if (!items.length) return null;

  return (
    <nav
      aria-label={t.home.discountTiers.jumpLabel}
      className="overflow-hidden rounded-xl border border-line bg-surface shadow-soft"
    >
      <div className="grid grid-cols-2 divide-x divide-y divide-line-soft md:grid-cols-4 md:divide-y-0">
        {items.map((item) => (
          <a
            key={item.id}
            href={`#${item.id}`}
            className={`group relative flex items-center justify-between gap-2.5 px-3.5 py-3 transition-colors md:px-4 md:py-3.5 ${item.hoverBg}`}
          >
            <span
              aria-hidden="true"
              className={`absolute inset-x-0 top-0 h-[3px] ${item.bar}`}
            />
            <div className="flex min-w-0 flex-col gap-0.5">
              <span className="truncate text-[13px] leading-tight font-bold tracking-tight text-ink tabular-nums md:text-[14px]">
                {item.label}
              </span>
              <span className={`text-[11.5px] leading-tight font-semibold tabular-nums ${item.countText}`}>
                {t.home.discountTiers.jumpCount(num(item.count))}
              </span>
            </div>
            <span
              className={`flex size-6 shrink-0 items-center justify-center rounded-full transition-colors md:size-7 ${item.iconWrap}`}
              aria-hidden="true"
            >
              <ChevronRight size={14} className="transition-transform group-hover:translate-x-px" />
            </span>
          </a>
        ))}
      </div>
    </nav>
  );
}
