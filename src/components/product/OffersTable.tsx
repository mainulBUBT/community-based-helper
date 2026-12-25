"use client";

import { AlertTriangle, Banknote, CalendarClock, ChevronRight, CreditCard, ExternalLink, Gift, Package, Percent, Phone, ShieldCheck, Tag, Truck, Wallet, X, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { SellerLogo } from "@/components/seller/SellerLogo";
import { VerifiedBadge } from "@/components/seller/VerifiedBadge";
import { Badge } from "@/components/ui/Badge";
import { withAffiliate } from "@/config/affiliate";
import { useI18n } from "@/hooks/useI18n";
import { trackEvent } from "@/services/analytics";
import type { Condition, OfferView, PricePoint, Promo } from "@/types/catalog";
import { warrantyBadgeLabel, warrantyDetails, warrantyTone } from "@/utils/categories";
import { neverCharged, realOldPrice, storeTitle } from "@/utils/catalog";
import { offerDeliveryCharges } from "@/utils/delivery";
import { formatTaka, takaRange, telLink } from "@/utils/format";

const TONE: Partial<Record<Condition, "ok" | "gold" | "brand">> = { official: "ok", unofficial: "gold", replica_premium: "brand" };

// ধরনের নাম worker ইংরেজিতে আর অ্যাডমিন বাংলায় লেখে, তাই দুটোই ধরা
const KIND_ICONS: [RegExp, LucideIcon][] = [
  [/gift|উপহার/i, Gift],
  [/emi|কিস্তি/i, CalendarClock],
  [/card|কার্ড/i, CreditCard],
  [/bkash|nagad|cashback/i, Wallet],
  [/discount|coupon|কুপন/i, Percent],
  [/bundle/i, Package],
];
const kindIcon = (kind: string) => KIND_ICONS.find(([pattern]) => pattern.test(kind))?.[1] ?? Tag;

// মোবাইলে অফারের লেখা সারিতে কেটে যেত; বোতাম চাপলে নিচ থেকে পুরো তালিকা
function PromoSheet({ promos, offer, link }: { promos: Promo[]; offer: OfferView; link: string | null }) {
  const { t, num, lang } = useI18n();
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const { seller } = offer;

  useEffect(() => {
    if (open) dialog.current?.showModal();
    else dialog.current?.close();
  }, [open]);

  const until = (date: string) => t.product.promoUntil(new Date(date).toLocaleDateString(lang === "bn" ? "bn-BD" : "en-GB", { day: "numeric", month: "long" }));

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex h-7 w-fit items-center gap-1 rounded-full border border-gold-text/20 bg-gold-soft pr-2 pl-2.5 text-xs font-bold text-gold-text md:hidden"
      >
        <Tag size={13} aria-hidden="true" />
        {t.product.promoCount(num(promos.length))}
        <ChevronRight size={13} aria-hidden="true" />
      </button>
      <dialog
        ref={dialog}
        aria-label={t.product.promoTitle(seller.name)}
        onClose={() => setOpen(false)}
        onClick={(e) => e.target === e.currentTarget && setOpen(false)}
        className="mx-0 mt-auto mb-0 max-h-[85dvh] w-full max-w-none rounded-t-2xl bg-surface p-0 text-ink shadow-2xl"
      >
        <div className="flex flex-col px-4 pt-2 pb-[calc(1rem+env(safe-area-inset-bottom))]">
          <span className="mx-auto mb-3 h-1 w-10 rounded-full bg-line" aria-hidden="true" />
          <div className="flex items-center gap-2.5">
            <SellerLogo seller={seller} />
            <h2 className="flex-1 text-base font-bold">{t.product.promoTitle(seller.name)}</h2>
            <button type="button" aria-label={t.common.close} onClick={() => setOpen(false)} className="flex size-9 items-center justify-center rounded-full bg-surface-2 text-dim">
              <X size={17} aria-hidden="true" />
            </button>
          </div>
          <p className="mt-1 mb-3 text-[13px] text-dim">{t.product.promoSub}</p>
          <ul className="divide-y divide-line-soft border-t border-line-soft">
            {promos.map((promo) => {
              const Icon = kindIcon(promo.kind);
              const meta = [t.product.promoKinds[promo.kind], promo.endsOn && until(promo.endsOn)].filter(Boolean).join(" · ");
              return (
                <li key={promo.id} className="flex gap-3 py-3">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-gold-soft text-gold-text">
                    <Icon size={18} aria-hidden="true" />
                  </span>
                  <span className="flex min-w-0 flex-col gap-0.5">
                    <span className="text-sm leading-relaxed font-medium">{promo.text}</span>
                    {meta && <span className="text-xs text-dim">{meta}</span>}
                  </span>
                </li>
              );
            })}
          </ul>
          {link && (
            <a href={link} target="_blank" rel="noopener nofollow" onClick={() => trackEvent("store-click", `/seller/${seller.id}/`)} className="mt-3 flex h-11 items-center justify-center gap-2 rounded-md bg-cta text-[15px] font-semibold text-cta-ink hover:bg-cta-hover">
              {t.product.promoGo(seller.name)}
              <ExternalLink size={16} aria-hidden="true" />
            </a>
          )}
        </div>
      </dialog>
    </>
  );
}

function InfoLine({ icon: Icon, parts }: { icon: LucideIcon; parts: string[] }) {
  if (!parts.length) return null;
  return (
    <span className="flex min-w-0 items-start gap-2 text-xs leading-5 text-dim">
      <Icon size={14} className="mt-0.5 shrink-0 text-dim/80" aria-hidden="true" />
      <span className="min-w-0 break-words">{parts.join(" · ")}</span>
    </span>
  );
}

function OfferRow({ offer, official, lowest, best, warranty, showCondition, commodity, inflated, sharedLink, variantHint, deliveryClass }: { offer: OfferView; official: number | null; lowest: number | null; best: boolean; warranty: boolean; showCondition: boolean; commodity: boolean; inflated: boolean; sharedLink: boolean; variantHint: string | null; deliveryClass: string | null | undefined }) {
  const { t, ago, lang, prefix, num } = useI18n();
  const { seller } = offer;
  const link = withAffiliate(offer.url ?? seller.website, seller.affiliateCode);
  const oldPrice = inflated ? null : realOldPrice(offer.oldPrice, official);
  const fee = (amount: number, max?: number | null) => {
    const text = takaRange(amount, max, lang, t.product.deliveryFree) ?? "";
    return amount ? `+${text}` : text;
  };
  // এই পণ্যের শ্রেণি ধরে দোকানের rule; অফারে যাচাই করা চার্জ থাকলে সেটাই আগে
  const charges = offerDeliveryCharges(offer, seller.delivery, deliveryClass);
  const deliveryParts = (
    charges?.dhaka != null && charges.dhaka === charges.outside && charges.dhakaMax === charges.outsideMax
      ? [t.product.deliveryEverywhere(fee(charges.dhaka, charges.dhakaMax))]
      : [charges?.dhaka != null && t.product.deliveryDhaka(fee(charges.dhaka, charges.dhakaMax)), charges?.outside != null && t.product.deliveryOutside(fee(charges.outside, charges.outsideMax))]
  ).filter((part): part is string => Boolean(part));

  const sellerTitle = storeTitle({ commodity }, offer);

  const stock = offer.inStock === null ? t.stock.unknown : offer.inStock ? t.stock.yes : t.stock.no;
  const stockDot = offer.inStock === null ? "bg-dim/50" : offer.inStock ? "bg-ok" : "bg-danger";
  const priceGap = !best && lowest != null && offer.inStock !== false && offer.price > lowest ? offer.price - lowest : 0;
  const warrantyBadge = warrantyBadgeLabel(t, offer, warranty);
  // badge-এ যে ওয়ারেন্টির নাম ইতিমধ্যে আছে সেটা নিচের লাইনে আবার দেখানো হয় না
  const warrantyParts = warrantyDetails(t, offer, num).filter((part) => !showCondition || part !== warrantyBadge);
  const action = `flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-md px-3.5 text-[13px] font-semibold whitespace-nowrap transition-colors md:h-10 md:px-4 md:text-sm ${best ? "bg-cta text-cta-ink hover:bg-cta-hover" : "border border-line bg-surface text-ink hover:border-brand/50 hover:text-brand-text"}`;

  const actionButton = link ? (
    <a href={link} target="_blank" rel="noopener nofollow" onClick={() => trackEvent("store-click", `/seller/${seller.id}/`)} className={action}>
      {t.product.goToStore}
      <ExternalLink size={14} aria-hidden="true" />
    </a>
  ) : (
    seller.phone && (
      <a href={telLink(seller.phone)} className={action}>
        <Phone size={14} aria-hidden="true" />
        {t.seller.call}
      </a>
    )
  );

  const hasBadges = Boolean(offer.brand || showCondition || offer.region);
  const badgeItems = hasBadges ? (
    <>
      {/* কমোডিটি পণ্যে দোকান যে ব্র্যান্ডের প্যাকেট বেচে সেটাই আলাদা — নামের পাশে লেবেল */}
      {offer.brand && <span className="inline-flex shrink-0 items-center rounded-xs bg-surface-2 px-1.5 py-0.5 text-[11px] font-semibold text-dim">{offer.brand}</span>}
      {showCondition && (
        <Badge size="sm" tone={warrantyTone(offer, warranty) ?? TONE[offer.condition] ?? "neutral"}>
          <span className="whitespace-nowrap">{warrantyBadge}</span>
        </Badge>
      )}
      {offer.region && (
        <Badge size="sm" tone="neutral">
          <span className="whitespace-nowrap">{offer.region}</span>
        </Badge>
      )}
    </>
  ) : null;

  return (
    <li className={`flex flex-col gap-2 px-4 py-4 transition-colors md:grid md:grid-cols-[minmax(0,1fr)_auto] md:items-center md:gap-x-6 md:px-5 md:py-5 ${best ? "border-l-[3px] border-l-ok bg-ok-soft/40 pl-[13px] md:pl-[17px]" : "hover:bg-surface-2/30"}`}>
      <div className="flex min-w-0 items-start gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-white p-1 ring-1 ring-line-soft">
          <SellerLogo seller={seller} size={30} />
        </span>
        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          <div className="flex min-w-0 items-start justify-between gap-3">
            <div className="flex min-w-0 flex-1 flex-col gap-1.5 md:flex-row md:flex-wrap md:items-center md:gap-x-2 md:gap-y-1.5">
              <div className="flex min-w-0 items-center gap-1.5">
                <Link href={`${prefix}/seller/${seller.id}/`} className="min-w-0 truncate text-[15px] leading-snug font-semibold text-ink transition-colors hover:text-brand-text">
                  {seller.name}
                </Link>
                <VerifiedBadge verified={seller.verified} lang={lang} />
              </div>
              {badgeItems && <div className="flex flex-wrap items-center gap-1.5 md:gap-2">{badgeItems}</div>}
            </div>

            <span className="flex shrink-0 flex-col items-end gap-0.5 md:hidden">
              {best && (
                <span className="rounded-full bg-ok-soft px-2 py-0.5 text-[11px] leading-none font-bold text-ok ring-1 ring-ok/25">
                  {t.product.cheapest}
                </span>
              )}
              <span className="text-[18px] leading-tight font-bold tracking-tight text-ink tabular-nums">{formatTaka(offer.price, lang)}</span>
              {oldPrice && oldPrice > offer.price && <span className="text-[11.5px] leading-4 text-dim line-through tabular-nums">{formatTaka(oldPrice, lang)}</span>}
              {priceGap > 0 && <span className="text-[11px] leading-4 font-medium text-dim tabular-nums">+{formatTaka(priceGap, lang)}</span>}
            </span>
          </div>

          {sellerTitle && <span className="text-[13px] leading-relaxed text-dim">{sellerTitle}</span>}

          <div className="flex min-w-0 flex-col gap-1">
            <div className="flex min-w-0 items-center justify-between gap-3">
              <span className="flex min-w-0 items-center gap-2 text-xs leading-5 text-dim">
                <span className="flex size-4 shrink-0 items-center justify-center" aria-hidden="true">
                  <span className={`size-1.5 rounded-full ${stockDot}`} />
                </span>
                <span className="min-w-0 break-words">
                  {stock}, {ago(offer.checkedAt)}
                </span>
              </span>
              {actionButton && <span className="flex shrink-0 md:hidden">{actionButton}</span>}
            </div>
            <InfoLine icon={Truck} parts={deliveryParts} />
            {seller.delivery?.cod && <InfoLine icon={Banknote} parts={[t.product.cod]} />}
            {warrantyParts.length > 0 && <InfoLine icon={ShieldCheck} parts={warrantyParts} />}
            {sharedLink && variantHint && (
              <span className="flex items-start gap-2 text-xs leading-5 font-medium text-gold-text">
                <AlertTriangle size={13} className="mt-0.5 shrink-0" aria-hidden="true" />
                {t.product.checkVariant(variantHint)}
              </span>
            )}
            {!link && seller.phone && <span className="text-[13px] font-semibold text-ink">{seller.phone}</span>}
          </div>

          {offer.promos.length > 0 && (
            <div className="flex flex-col gap-1 pt-0.5">
              <PromoSheet promos={offer.promos} offer={offer} link={link} />
              {offer.promos.map((promo) => (
                <span key={promo.id} className="hidden items-start gap-1.5 text-xs leading-5 font-medium text-gold-text md:flex">
                  <Tag size={13} className="mt-0.5 shrink-0" aria-hidden="true" />
                  <span className="min-w-0 break-words">{promo.text}</span>
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="hidden shrink-0 items-center gap-6 self-center md:flex">
        <span className="flex flex-col items-end gap-0.5">
          {best && (
            <span className="rounded-full bg-ok-soft px-2 py-0.5 text-[11px] leading-none font-bold text-ok ring-1 ring-ok/25">
              {t.product.cheapest}
            </span>
          )}
          <span className="text-[20px] leading-tight font-bold tracking-tight text-ink tabular-nums">{formatTaka(offer.price, lang)}</span>
          {oldPrice && oldPrice > offer.price && <span className="text-xs leading-4 text-dim line-through tabular-nums">{formatTaka(oldPrice, lang)}</span>}
          {priceGap > 0 && <span className="text-[11px] leading-4 font-medium text-dim tabular-nums">+{formatTaka(priceGap, lang)}</span>}
        </span>

        {actionButton && <span className="flex shrink-0">{actionButton}</span>}
      </div>
    </li>
  );
}

interface OffersTableProps {
  offers: OfferView[];
  official: number | null;
  warranty: boolean;
  showCondition: boolean;
  // কমোডিটি পণ্যে দোকানের নিজের শিরোনামে ব্র্যান্ড/জাত থাকে, তাই সেটা দেখানো হয়
  commodity?: boolean;
  history: PricePoint[];
  // এই লিংকগুলো একই পণ্যের একাধিক ভার্সনে ব্যবহৃত — শপ পাতা ভুল ভার্সনে খুলতে পারে
  sharedLinks: Set<string>;
  // শপে যে ভার্সন বাছতে হবে (বেস ভার্সনে null — ওই লিংক ঠিক খোলে)
  variantHint: string | null;
  // দোকানের delivery rule মেলানোর শ্রেণি (ক্যাটাগরি থেকে); না থাকলে base চার্জ
  deliveryClass?: string | null;
}

export function OffersTable({ offers, official, warranty, showCondition, commodity = false, history, sharedLinks, variantHint, deliveryClass }: OffersTableProps) {
  // "সবচেয়ে কম" শুধু স্টকে থাকা দোকানের মধ্যে
  const available = offers.filter((offer) => offer.inStock !== false);
  const lowest = available.length ? Math.min(...available.map((offer) => offer.price)) : null;
  return (
    <ul className="divide-y divide-line-soft">
      {offers.map((offer) => (
        <OfferRow
          key={offer.id}
          offer={offer}
          official={official}
          lowest={lowest}
          best={available.includes(offer) && offer.price === lowest}
          warranty={warranty}
          showCondition={showCondition}
          commodity={commodity}
          inflated={neverCharged(offer, history)}
          sharedLink={sharedLinks.has(offer.url ?? offer.seller.website ?? "")}
          variantHint={variantHint}
          deliveryClass={deliveryClass}
        />
      ))}
    </ul>
  );
}
