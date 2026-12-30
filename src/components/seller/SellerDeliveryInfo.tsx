"use client";

import { Banknote, ExternalLink, Info, RotateCcw, ShieldCheck, Store, Truck, Wallet, type LucideIcon } from "lucide-react";
import { Panel } from "@/components/ui/Panel";
import { useI18n } from "@/hooks/useI18n";
import type { SellerDelivery, SellerDeliveryLink } from "@/types/catalog";
import { dayRange, takaRange } from "@/utils/format";
import { safeUrl } from "@/utils/url";

// নীতি-লিংকের টাইপ অনুযায়ী আইকন; অচেনা টাইপে লিংক হলে ExternalLink, নোট হলে Info
const LINK_ICONS: [RegExp, LucideIcon][] = [
  [/return|refund|ফেরত/i, RotateCcw],
  [/warranty|ওয়ারেন্টি/i, ShieldCheck],
  [/payment|advance|অগ্রিম|কিস্তি|cod/i, Wallet],
  [/shipping|courier|ডেলিভারি|ভারী/i, Truck],
  [/pickup|পিকআপ/i, Store],
];
const linkIcon = (link: SellerDeliveryLink) => LINK_ICONS.find(([pattern]) => pattern.test(link.type))?.[1] ?? (link.url ? ExternalLink : Info);

type Days = { min: number | null; max: number | null };

interface ChargeRow {
  key: string;
  label: string | null;
  dhaka: number | null;
  outside: number | null;
  dhakaMax: number | null;
  outsideMax: number | null;
  dhakaDays: Days | null;
  outsideDays: Days | null;
}

export function SellerDeliveryInfo({ delivery }: { delivery: SellerDelivery | null | undefined }) {
  const { t, num, lang } = useI18n();
  const info: Partial<SellerDelivery> = delivery ?? {};
  const fee = (amount: number, max?: number | null) => takaRange(amount, max, lang, t.product.deliveryFree) ?? t.product.deliveryFree;
  const baseDays: Days | null = info.minDays != null || info.maxDays != null ? { min: info.minDays ?? null, max: info.maxDays ?? null } : null;
  const daysText = (days: Days | null | undefined) => {
    const range = dayRange(days?.min ?? null, days?.max ?? null);
    return range ? t.product.deliveryDays(num(range)) : null;
  };
  const tierName = (rule: NonNullable<SellerDelivery["rules"]>[number]) =>
    rule.label?.trim() || (rule.if?.deliveryClass === "device" ? t.seller.tierDevice : rule.if?.deliveryClass === "accessory" ? t.seller.tierAccessory : rule.if?.deliveryClass ?? "");

  // শ্রেণির rule-গুলোই দোকানের রেট-তালিকা; base তখনই আলাদা সারি যদি সব শ্রেণি rule দিয়ে ঢাকা না থাকে
  const classRules = (info.rules ?? []).filter((rule) => rule.if?.deliveryClass);
  const covered = classRules.some((rule) => rule.if?.deliveryClass === "device") && classRules.some((rule) => rule.if?.deliveryClass === "accessory");
  const rows: ChargeRow[] = classRules.map((rule) => ({
    key: tierName(rule),
    label: tierName(rule),
    dhaka: rule.free ? 0 : (rule.dhaka ?? info.dhaka ?? null),
    outside: rule.free ? 0 : (rule.outside ?? info.outside ?? null),
    dhakaMax: rule.free ? 0 : (rule.dhakaMax ?? null),
    outsideMax: rule.free ? 0 : (rule.outsideMax ?? null),
    dhakaDays: rule.dhakaDays ?? info.dhakaDays ?? baseDays,
    outsideDays: rule.outsideDays ?? info.outsideDays ?? baseDays,
  }));
  if (!covered && (info.dhaka != null || info.outside != null)) {
    rows.unshift({
      key: "base",
      label: classRules.length ? t.seller.tierOther : null,
      dhaka: info.dhaka ?? null,
      outside: info.outside ?? null,
      dhakaMax: info.dhakaMax ?? null,
      outsideMax: info.outsideMax ?? null,
      dhakaDays: info.dhakaDays ?? baseDays,
      outsideDays: info.outsideDays ?? baseDays,
    });
  }

  const hasUnknown = info.dhaka == null || info.outside == null || info.cod == null;
  const returnNotice = info.returnApprovalRequired && info.returnDays != null
    ? t.seller.returnPolicyConditions(num(info.returnDays * 24))
    : null;
  // নীতি-লিংক পিল হিসেবে (URL লুকানো), লেখা-নোট সতর্কতা-কলআউট হিসেবে
  const pills = (info.links ?? []).filter((link) => link.url);
  const notices = (info.links ?? []).filter((link) => !link.url && link.text);
  const meta: { icon: LucideIcon; text: string }[] = [
    info.cod != null && { icon: Banknote, text: `${t.seller.cod}: ${info.cod ? t.seller.yes : t.seller.no}` },
    info.pickup != null && { icon: Store, text: `${t.seller.pickup}: ${info.pickup === false ? t.seller.pickupUnavailable : fee(info.pickup)}` },
    info.returnDays != null && { icon: RotateCcw, text: `${t.seller.returns}: ${t.seller.returnDays(num(info.returnDays))}` },
  ].filter((item): item is { icon: LucideIcon; text: string } => Boolean(item));
  if (!rows.length && !meta.length && !pills.length && !notices.length && !returnNotice && !hasUnknown) return null;

  return (
    <Panel title={t.seller.deliveryTitle}>
      <div className="flex flex-col">
        {rows.length > 0 && (
          <div className="flex flex-col divide-y divide-line-soft">
            {rows.map((row) => {
              const dhakaDays = daysText(row.dhakaDays);
              const outsideDays = daysText(row.outsideDays);
              const merged = row.dhaka != null && row.outside != null && row.dhaka === row.outside && row.dhakaMax === row.outsideMax && dhakaDays === outsideDays;
              const lines: { key: string; label: string; amount: number; max: number | null; days: string | null }[] =
                merged && row.dhaka != null
                  ? [{ key: "all", label: t.seller.everywhere, amount: row.dhaka, max: row.dhakaMax, days: dhakaDays }]
                  : [
                      row.dhaka != null && { key: "dhaka", label: t.seller.deliveryDhaka, amount: row.dhaka, max: row.dhakaMax, days: dhakaDays },
                      row.outside != null && { key: "outside", label: t.seller.deliveryOutside, amount: row.outside, max: row.outsideMax, days: outsideDays },
                    ].filter((line): line is { key: string; label: string; amount: number; max: number | null; days: string | null } => Boolean(line));
              if (!lines.length) return null;
              return (
                <div key={row.key} className="flex flex-col gap-1.5 px-4 py-3 md:px-5">
                  {row.label && (
                    <p className="flex items-center gap-1.5 text-xs font-semibold text-dim">
                      <Truck size={13} className="text-dim" aria-hidden="true" />
                      {row.label}
                    </p>
                  )}
                  {lines.map((line) => (
                    <div key={line.key} className="flex items-baseline justify-between gap-3 text-sm">
                      <span className="text-dim">{line.label}</span>
                      <span className="flex items-baseline gap-2 text-right">
                        <span className="font-semibold text-ink tabular-nums">{fee(line.amount, line.max)}</span>
                        {line.days && <span className="text-xs whitespace-nowrap text-dim tabular-nums">{line.days}</span>}
                      </span>
                    </div>
                  ))}
                </div>
              );
            })}
          </div>
        )}

        {meta.length > 0 && (
          <div className="flex flex-wrap gap-x-4 gap-y-1.5 border-t border-line-soft px-4 py-2.5 text-xs text-dim md:px-5">
            {meta.map(({ icon: Icon, text }) => (
              <span key={text} className="inline-flex items-center gap-1.5">
                <Icon size={13} className="text-dim" aria-hidden="true" />
                {text}
              </span>
            ))}
          </div>
        )}

        {(returnNotice || notices.length > 0) && (
          <ul className="flex flex-col gap-1.5 px-4 py-3 md:px-5">
            {returnNotice && (
              <li className="flex items-start gap-2 rounded-md border border-gold/30 bg-gold-soft px-3 py-2 text-xs leading-relaxed text-gold-text">
                <Info size={13} className="mt-px shrink-0" aria-hidden="true" />
                <span className="min-w-0">{returnNotice}</span>
              </li>
            )}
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
          <div className="flex flex-wrap gap-2 px-4 pb-4 md:px-5 md:pb-5">
            {pills.map((link, i) => {
              const href = safeUrl(link.url);
              if (!href) return null;
              const Icon = linkIcon(link);
              return (
                <a
                  key={`${link.type}-${i}`}
                  href={href}
                  target="_blank"
                  rel="noopener nofollow"
                  className="inline-flex items-center gap-1.5 rounded-md border border-line bg-surface px-3 py-2 text-xs font-semibold text-ink transition-colors hover:border-brand hover:text-brand-text"
                >
                  <Icon size={13} className="text-dim" aria-hidden="true" />
                  {link.label ?? t.seller.policiesTitle}
                  <ExternalLink size={12} className="text-dim" aria-hidden="true" />
                </a>
              );
            })}
          </div>
        )}

        {hasUnknown && <p className="border-t border-line-soft px-4 py-2.5 text-xs text-dim md:px-5">{t.seller.deliveryInfoUnknown}</p>}
      </div>
    </Panel>
  );
}
