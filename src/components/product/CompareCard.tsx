"use client";

import { ArrowRight, TrendingUp } from "lucide-react";
import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { SellerLogo } from "@/components/seller/SellerLogo";
import { useI18n } from "@/hooks/useI18n";
import type { ComparePickData } from "@/types/home";
import { formatTaka } from "@/utils/format";
import { isRemoteImage, optimizedImage, optimizedSrcSet } from "@/utils/image";
import { ProductIcon } from "./ProductIcon";

// প্রতিবার পাতা খুললে একবার; পাতার ভেতরে ঘোরাঘুরিতে কার্ড বদলায় না
const seed = typeof window === "undefined" ? 0 : Math.random();
const still = () => () => {};
// পাশের হিরোর সমান উচ্চতায় থাকতে সবচেয়ে সস্তা ৩টা দোকানই দেখাই, বাকিগুলো "সব দাম"-এ
const SHOWN_SHOPS = 3;

export function CompareCard({ picks }: { picks: ComparePickData[] }) {
  const { t, num, lang, prefix } = useI18n();
  // build এর HTML এ প্রথমটা, ব্রাউজারে hydration এর পরে এলোমেলো একটা
  const roll = useSyncExternalStore(still, () => seed, () => 0);
  const [failed, setFailed] = useState(false);
  const [directSrc, setDirectSrc] = useState<string | null>(null);
  const pick = picks[Math.floor(roll * picks.length)];
  if (!pick) return null;
  const { product, compareAt } = pick.summary;
  const photo = !failed && product.images?.[0];
  const proxied = photo && directSrc !== photo;
  const failImage = () => {
    if (photo && directSrc !== photo && isRemoteImage(photo)) {
      setDirectSrc(photo);
      return;
    }
    setFailed(true);
  };
  // কার্ডে যেই ভার্সন দেখাই লিংকেও সেটাই পাঠাই — পণ্যের পাতা ওই ভার্সনেই খোলে
  const link = `${prefix}/product/${product.slug}/?v=${pick.variantId}`;
  const shops = pick.offers.slice(0, SHOWN_SHOPS);
  // "সবচেয়ে কম" শুধু স্টকে থাকা দোকানের মধ্যে; কোথাও স্টক না থাকলে তবেই সব দোকান থেকে (পণ্যের পাতার মতোই)
  const available = shops.filter((offer) => offer.inStock !== false);
  const pool = available.length ? available : shops;
  const lowestPrice = pool.length ? Math.min(...pool.map((offer) => offer.price)) : null;
  const highestPrice = shops.length ? Math.max(...shops.map((offer) => offer.price)) : 0;
  const gap = lowestPrice !== null ? highestPrice - lowestPrice : 0;
  const saving = compareAt && lowestPrice !== null ? compareAt - lowestPrice : 0;
  const offPercent = compareAt ? Math.round((saving / compareAt) * 100) : 0;
  const moreShops = pick.sellerTotal - shops.length;

  return (
    <aside
      className="relative isolate flex min-w-0 flex-col overflow-hidden rounded-lg border border-line bg-surface shadow-soft"
      style={{
        backgroundImage:
          "linear-gradient(180deg, var(--color-fest-night) 0px, var(--color-fest-night) 44px, var(--color-fest-night-mid) 74px, var(--color-surface) 114px, var(--color-surface) 100%)",
      }}
    >
      <div className="flex items-center justify-between gap-2 px-4 py-2.5 text-white">
        <span className="inline-flex items-center gap-2 text-[11px] leading-none font-semibold tracking-wide text-fest-cream">
          <span className="size-1.5 rounded-full bg-live shadow-[0_0_0_3px_color-mix(in_srgb,var(--color-live)_22%,transparent)]" aria-hidden="true" />
          {t.home.compareEyebrow}
        </span>
        {saving > 0 && (
          <span className="inline-flex items-center rounded-sm bg-sale-soft px-2 py-0.5 text-[10.5px] leading-none font-bold text-sale ring-1 ring-sale/25 tabular-nums">
            {offPercent > 0
              ? t.home.compareOff(num(offPercent))
              : t.home.compareSaved(num(saving.toLocaleString(lang === "bn" ? "bn-BD" : "en-IN")))}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col px-3 pt-0.5 pb-3">
        <div className="flex items-center gap-3 rounded-md border border-line bg-surface p-3 shadow-soft">
          <div className="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-sm border border-line-soft bg-white p-1.5 sm:size-[70px]">
            {photo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                ref={(el) => {
                  // hydration-এর আগে ভাঙলে onError মিস হয় — mount-এই ধরে ফেলা
                  if (el?.complete && el.naturalWidth === 0) failImage();
                }}
                src={proxied ? optimizedImage(photo, 192) : photo}
                srcSet={proxied ? optimizedSrcSet(photo, [96, 192, 320]) : undefined}
                sizes={proxied ? "70px" : undefined}
                width={140}
                height={140}
                alt={product.commodity ? product.name : `${product.brand} ${product.name}`}
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                onError={failImage}
                className="size-full object-contain"
              />
            ) : (
              <ProductIcon product={product} size="fill" plain />
            )}
          </div>
          <div className="min-w-0 flex-1">
            <span className="block truncate text-[10px] font-bold tracking-[0.06em] text-dim uppercase">
              {product.brand}
            </span>
            {/* পুরো কার্ডটাই এই লিংকে ক্লিকযোগ্য (দোকানের সারি আর বোতাম ওপরে থাকে) */}
            <Link
              href={link}
              className="mt-0.5 block line-clamp-2 text-[14.5px] leading-[1.3] font-bold text-ink after:absolute after:inset-0 hover:text-brand-text"
            >
              {product.name}
            </Link>
            {pick.variantLabel && (
              <span className="mt-1 inline-flex max-w-full items-center truncate rounded-xs bg-surface-2 px-1.5 py-0.5 text-[10px] leading-none font-semibold text-dim">
                {pick.variantLabel}
              </span>
            )}
          </div>
          {lowestPrice !== null && (
            <span className="flex shrink-0 flex-col items-end gap-0.5 ps-1 text-right">
              <span className="text-[18px] leading-none font-bold tracking-tight text-ink tabular-nums sm:text-[19px]">
                {formatTaka(lowestPrice, lang)}
              </span>
              {compareAt && saving > 0 && (
                <span className="text-[11px] text-dim line-through tabular-nums">{formatTaka(compareAt, lang)}</span>
              )}
            </span>
          )}
        </div>

        <div className="mt-3 flex items-center justify-between gap-2 px-1 pb-1.5">
          <span className="text-[10.5px] font-bold tracking-[0.06em] text-dim uppercase">
            {t.home.compareByShop}
          </span>
          {moreShops > 0 && (
            <span className="shrink-0 text-[10.5px] font-bold text-brand-text tabular-nums">
              {t.home.compareMore(num(moreShops))}
            </span>
          )}
        </div>

        <ul className="flex flex-1 flex-col divide-y divide-line-soft overflow-hidden rounded-md border border-line bg-surface">
          {shops.map((offer) => {
            const best = lowestPrice !== null && pool.includes(offer) && offer.price === lowestPrice;
            const delta = lowestPrice !== null ? offer.price - lowestPrice : 0;
            return (
              <li key={offer.id} className="flex flex-1">
                <Link
                  href={link}
                  className={`relative z-10 flex min-h-11 flex-1 items-center gap-2.5 border-l-2 px-3 py-2 transition-colors duration-150 ${
                    best
                      ? "border-l-ok bg-ok-soft hover:bg-ok-soft"
                      : "border-l-transparent bg-surface hover:bg-surface-2"
                  }`}
                >
                  <SellerLogo seller={offer.seller} size={22} />
                  <span className="flex min-w-0 flex-1 items-center gap-1.5">
                    <span className="truncate text-[13px] font-semibold text-ink">
                      {offer.seller.name}
                    </span>
                    {best && (
                      <span className="shrink-0 rounded-xs bg-surface px-1.5 py-0.5 text-[9.5px] leading-none font-bold text-ok ring-1 ring-ok/25">
                        {t.product.cheapest}
                      </span>
                    )}
                  </span>
                  {delta > 0 && (
                    <span className="flex w-[64px] shrink-0 items-center justify-end gap-0.5 text-[11px] font-semibold whitespace-nowrap text-sale tabular-nums sm:w-[74px]">
                      <TrendingUp size={11} strokeWidth={2.3} className="shrink-0" aria-hidden="true" />
                      {`+${formatTaka(delta, lang)}`}
                    </span>
                  )}
                  <span
                    className={`w-[70px] shrink-0 text-right text-[13.5px] font-bold whitespace-nowrap tabular-nums sm:w-[78px] ${
                      best ? "text-ok" : "text-ink"
                    }`}
                  >
                    {formatTaka(offer.price, lang)}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="mt-auto flex items-center gap-3 border-t border-line-soft bg-surface-2 px-4 py-2.5 text-[11px] text-dim">
        <span className="min-w-0 truncate">
          {t.home.compareFound(num(pick.sellerTotal))}
          {gap > 0 && (
            <>
              <span className="mx-1.5 text-line" aria-hidden="true">·</span>
              <span className="font-semibold text-ink tabular-nums">{t.home.compareGap(formatTaka(gap, lang))}</span>
            </>
          )}
        </span>
        <Link
          href={link}
          className="relative z-10 ms-auto inline-flex h-8.5 shrink-0 items-center gap-1 rounded-md bg-fest-sun px-3.5 text-[12.5px] font-bold text-fest-sun-ink shadow-soft transition-transform duration-150 hover:-translate-y-px"
        >
          {t.home.compareSeeAll}
          <ArrowRight size={13} aria-hidden="true" />
        </Link>
      </div>
    </aside>
  );
}
