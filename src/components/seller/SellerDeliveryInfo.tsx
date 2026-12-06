"use client";

import { Panel } from "@/components/ui/Panel";
import { useI18n } from "@/hooks/useI18n";
import type { SellerDelivery } from "@/types/catalog";
import { dayRange, formatTaka } from "@/utils/format";

export function SellerDeliveryInfo({ delivery }: { delivery: SellerDelivery | null | undefined }) {
  const { t, num, lang } = useI18n();
  const info: Partial<SellerDelivery> = delivery ?? {};
  const fee = (amount: number) => (amount ? formatTaka(amount, lang) : t.product.deliveryFree);
  const days = dayRange(info.minDays ?? null, info.maxDays ?? null);
  const rows = [
    info.dhaka != null && { label: t.seller.deliveryDhaka, value: [fee(info.dhaka), days && t.product.deliveryDays(num(days))].filter(Boolean).join(" · ") },
    info.outside != null && { label: t.seller.deliveryOutside, value: fee(info.outside) },
    info.cod != null && { label: t.seller.cod, value: info.cod ? t.seller.yes : t.seller.no },
    info.returnDays != null && { label: t.seller.returns, value: t.seller.returnDays(num(info.returnDays)) },
  ].filter((row): row is { label: string; value: string } => Boolean(row));
  const hasUnknown = info.dhaka == null || info.outside == null || info.cod == null;
  if (!rows.length && !hasUnknown) return null;

  return (
    <Panel title={t.seller.deliveryTitle}>
      {rows.length > 0 && (
        <dl className="divide-y divide-line-soft">
          {rows.map((row) => (
            <div key={row.label} className="flex justify-between gap-4 px-4 py-3 text-sm md:px-5">
              <dt className="text-dim">{row.label}</dt>
              <dd className="text-right font-semibold text-ink">{row.value}</dd>
            </div>
          ))}
        </dl>
      )}
      {hasUnknown && <p className="border-t border-line-soft px-4 py-3 text-xs text-dim md:px-5">{t.seller.deliveryInfoUnknown}</p>}
    </Panel>
  );
}
