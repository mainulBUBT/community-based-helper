"use client";

import { Banknote, ExternalLink, Info, RotateCcw, ShieldCheck, Store, Truck, Wallet, type LucideIcon } from "lucide-react";
import { Panel } from "@/components/ui/Panel";
import { useI18n } from "@/hooks/useI18n";
import type { SellerDelivery, SellerDeliveryLink } from "@/types/catalog";
import { dayRange, formatTaka } from "@/utils/format";

// নীতি-লিংকের টাইপ অনুযায়ী আইকন; অচেনা টাইপে লিংক হলে ExternalLink, নোট হলে Info
const LINK_ICONS: [RegExp, LucideIcon][] = [
  [/return|refund|ফেরত/i, RotateCcw],
  [/warranty|ওয়ারেন্টি/i, ShieldCheck],
  [/payment|advance|অগ্রিম|কিস্তি|cod/i, Wallet],
  [/shipping|courier|ডেলিভারি|ভারী/i, Truck],
  [/pickup|পিকআপ/i, Store],
];
const linkIcon = (link: SellerDeliveryLink) => LINK_ICONS.find(([pattern]) => pattern.test(link.type))?.[1] ?? (link.url ? ExternalLink : Info);

const chip = "inline-flex items-center gap-1.5 rounded-md border border-line-soft bg-surface-2 px-2.5 py-1.5 text-xs text-ink";

export function SellerDeliveryInfo({ delivery }: { delivery: SellerDelivery | null | undefined }) {
  const { t, num, lang } = useI18n();
  const info: Partial<SellerDelivery> = delivery ?? {};
  const fee = (amount: number) => (amount ? formatTaka(amount, lang) : t.product.deliveryFree);
  const days = dayRange(info.minDays ?? null, info.maxDays ?? null);
  const hasUnknown = info.dhaka == null || info.outside == null || info.cod == null;
  // base থেকে আলাদা হওয়া শ্রেণি-চার্জই আলাদা করে দেখানো দরকার (একই হলে base-ই বোঝায়)
  const rules = (info.rules ?? []).filter(
    (rule) => rule.if?.deliveryClass && (rule.free || (rule.dhaka != null && rule.dhaka !== info.dhaka) || (rule.outside != null && rule.outside !== info.outside)),
  );
  const tierName = (rule: NonNullable<SellerDelivery["rules"]>[number]) =>
    rule.if?.deliveryClass === "device" ? t.seller.tierDevice : rule.if?.deliveryClass === "accessory" ? t.seller.tierAccessory : rule.if?.deliveryClass ?? "";
  // নীতি-লিংক পিল হিসেবে (URL লুকানো), লেখা-নোট সতর্কতা-কলআউট হিসেবে
  const pills = (info.links ?? []).filter((link) => link.url);
  const notices = (info.links ?? []).filter((link) => !link.url && link.text);
  const hasCharges = info.dhaka != null || info.outside != null;
  if (!hasCharges && info.cod == null && info.pickup == null && !rules.length && !pills.length && !notices.length && !hasUnknown) return null;

  const cards = [
    hasCharges && info.dhaka != null && { label: t.seller.deliveryDhaka, price: info.dhaka },
    hasCharges && info.outside != null && { label: t.seller.deliveryOutside, price: info.outside },
  ].filter(Boolean) as { label: string; price: number }[];

  return (
    <Panel title={t.seller.deliveryTitle}>
      <div className="flex flex-col gap-3 p-4 md:p-5">
        {cards.length > 0 && (
          <div className="grid grid-cols-2 gap-2">
            {cards.map((card) => (
              <div key={card.label} className="rounded-lg border border-line-soft bg-surface-2 p-3">
                <p className="flex items-center gap-1.5 text-xs text-dim">
                  <Truck size={13} className="text-faint" aria-hidden="true" />
                  {card.label}
                </p>
                <p className="mt-1 text-lg leading-tight font-bold tracking-tight text-ink">{fee(card.price)}</p>
                {days && <p className="mt-0.5 text-xs text-dim">{t.product.deliveryDays(num(days))}</p>}
              </div>
            ))}
          </div>
        )}

        {(info.cod != null || info.pickup != null) && (
          <div className="flex flex-wrap gap-2">
            {info.cod != null && (
              <span className={chip}>
                <Banknote size={13} className="text-faint" aria-hidden="true" />
                {t.seller.cod}: <b className="font-semibold">{info.cod ? t.seller.yes : t.seller.no}</b>
              </span>
            )}
            {info.pickup != null && (
              <span className={chip}>
                <Store size={13} className="text-faint" aria-hidden="true" />
                {t.seller.pickup}: <b className="font-semibold">{info.pickup === false ? t.seller.pickupUnavailable : fee(info.pickup)}</b>
              </span>
            )}
          </div>
        )}

        {rules.length > 0 && (
          <p className="flex items-start gap-1.5 text-xs text-dim">
            <Truck size={13} className="mt-px shrink-0 text-faint" aria-hidden="true" />
            <span className="flex flex-wrap gap-x-3 gap-y-1">
              {rules.map((rule) => (
                <span key={tierName(rule)}>
                  {tierName(rule)}: {fee(rule.free ? 0 : rule.dhaka ?? 0)}
                  {rule.outside != null && rule.outside !== info.outside && ` · ${t.seller.deliveryOutside} ${fee(rule.outside)}`}
                </span>
              ))}
            </span>
          </p>
        )}

        {notices.length > 0 && (
          <ul className="flex flex-col gap-1.5">
            {notices.map((link, i) => {
              const Icon = linkIcon(link);
              return (
                <li key={`${link.type}-${i}`} className="flex items-start gap-2 rounded-md border border-gold/30 bg-gold-soft px-3 py-2 text-xs leading-relaxed text-gold-text">
                  <Icon size={13} className="mt-px shrink-0" aria-hidden="true" />
                  <span className="min-w-0">{link.label && <b className="font-semibold">{link.label}: </b>}{link.text}</span>
                </li>
              );
            })}
          </ul>
        )}

        {pills.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {pills.map((link, i) => {
              const Icon = linkIcon(link);
              return (
                <a
                  key={`${link.type}-${i}`}
                  href={link.url!}
                  target="_blank"
                  rel="noopener nofollow"
                  className="inline-flex items-center gap-1.5 rounded-md border border-line bg-surface px-3 py-2 text-xs font-semibold text-ink transition-colors hover:border-brand hover:text-brand"
                >
                  <Icon size={13} className="text-faint" aria-hidden="true" />
                  {link.label ?? t.seller.policiesTitle}
                  <ExternalLink size={12} className="text-faint" aria-hidden="true" />
                </a>
              );
            })}
          </div>
        )}

        {hasUnknown && <p className="border-t border-line-soft pt-3 text-xs text-dim">{t.seller.deliveryInfoUnknown}</p>}
      </div>
    </Panel>
  );
}
