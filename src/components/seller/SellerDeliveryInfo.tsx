"use client";

import { ExternalLink, Info, RotateCcw, ShieldCheck, Store, Truck, Wallet, type LucideIcon } from "lucide-react";
import { Panel } from "@/components/ui/Panel";
import { useI18n } from "@/hooks/useI18n";
import type { SellerDelivery } from "@/types/catalog";
import { dayRange, formatTaka } from "@/utils/format";

// নীতি-লিংকের টাইপ অনুযায়ী আইকন; অচেনা টাইপে লিংক হলে ExternalLink, নোট হলে Info
const LINK_ICONS: [RegExp, LucideIcon][] = [
  [/return|refund|ফেরত/i, RotateCcw],
  [/warranty|ওয়ারেন্টি/i, ShieldCheck],
  [/payment|advance|অগ্রিম|কিস্তি|cod/i, Wallet],
  [/shipping|courier|ডেলিভারি|ভারী/i, Truck],
  [/pickup|পিকআপ/i, Store],
];

export function SellerDeliveryInfo({ delivery }: { delivery: SellerDelivery | null | undefined }) {
  const { t, num, lang } = useI18n();
  const info: Partial<SellerDelivery> = delivery ?? {};
  const fee = (amount: number) => (amount ? formatTaka(amount, lang) : t.product.deliveryFree);
  const days = dayRange(info.minDays ?? null, info.maxDays ?? null);
  const rows = [
    info.dhaka != null && { label: t.seller.deliveryDhaka, value: [fee(info.dhaka), days && t.product.deliveryDays(num(days))].filter(Boolean).join(" · ") },
    info.outside != null && { label: t.seller.deliveryOutside, value: fee(info.outside) },
    info.cod != null && { label: t.seller.cod, value: info.cod ? t.seller.yes : t.seller.no },
    info.pickup != null && info.pickup !== false && { label: t.seller.pickup, value: fee(info.pickup) },
    info.pickup === false && { label: t.seller.pickup, value: t.seller.pickupUnavailable },
    info.returnDays != null && { label: t.seller.returns, value: t.seller.returnDays(num(info.returnDays)) },
  ].filter((row): row is { label: string; value: string } => Boolean(row));
  const hasUnknown = info.dhaka == null || info.outside == null || info.cod == null;
  // base থেকে আলাদা হওয়া শ্রেণি-চার্জই আলাদা করে দেখানো দরকার (একই হলে base-ই বোঝায়)
  const rules = (info.rules ?? []).filter(
    (rule) => rule.if?.deliveryClass && (rule.free || (rule.dhaka != null && rule.dhaka !== info.dhaka) || (rule.outside != null && rule.outside !== info.outside)),
  );
  const links = (info.links ?? []).filter((link) => link.url || link.text);
  if (!rows.length && !hasUnknown && !rules.length && !links.length) return null;

  const tierName = (rule: NonNullable<SellerDelivery["rules"]>[number]) =>
    rule.if?.deliveryClass === "device" ? t.seller.tierDevice : rule.if?.deliveryClass === "accessory" ? t.seller.tierAccessory : rule.if?.deliveryClass ?? "";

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
      {rules.length > 0 && (
        <p className="flex flex-wrap gap-x-3 gap-y-1 border-t border-line-soft px-4 py-3 text-xs text-dim md:px-5">
          <Truck size={13} className="mt-px shrink-0 text-faint" aria-hidden="true" />
          {rules.map((rule) => (
            <span key={tierName(rule)}>
              {tierName(rule)}: {fee(rule.free ? 0 : rule.dhaka ?? 0)}
              {rule.outside != null && rule.outside !== info.outside && ` · ${t.seller.deliveryOutside} ${fee(rule.outside)}`}
            </span>
          ))}
        </p>
      )}
      {links.length > 0 && (
        <ul className="flex flex-col gap-1.5 border-t border-line-soft px-4 py-3 text-xs md:px-5">
          {links.map((link, i) => {
            const Icon = LINK_ICONS.find(([pattern]) => pattern.test(link.type))?.[1] ?? (link.url ? ExternalLink : Info);
            return (
              <li key={`${link.type}-${i}`} className="flex min-w-0 items-center gap-1.5 text-dim">
                <Icon size={13} className="shrink-0 text-faint" aria-hidden="true" />
                <span className="shrink-0 font-semibold text-ink">{link.label ?? t.seller.policiesTitle}:</span>
                {link.url ? (
                  <a href={link.url} target="_blank" rel="noopener nofollow" className="inline-flex min-w-0 items-center gap-1 text-brand hover:underline">
                    <span className="truncate">{link.text ?? link.url}</span>
                    <ExternalLink size={12} className="shrink-0" aria-hidden="true" />
                  </a>
                ) : (
                  <span className="min-w-0">{link.text}</span>
                )}
              </li>
            );
          })}
        </ul>
      )}
      {hasUnknown && <p className="border-t border-line-soft px-4 py-3 text-xs text-dim md:px-5">{t.seller.deliveryInfoUnknown}</p>}
    </Panel>
  );
}
