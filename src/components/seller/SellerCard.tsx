import { Banknote, ChevronRight, Globe, MapPin, Store } from "lucide-react";
import Link from "@/components/ui/Link";
import { i18nFor } from "@/i18n/site";
import type { Lang } from "@/lib/preferences";
import type { Seller } from "@/types/catalog";
import { splitList } from "@/utils/format";
import { sellerAreaLabel, sellerChannels } from "@/utils/seller";
import { SellerLogo } from "./SellerLogo";
import { VerifiedBadge } from "./VerifiedBadge";

function FacebookGlyph() {
  return (
    <svg width={11} height={11} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M13.5 21v-7h2.4l.4-3h-2.8V9.1c0-.9.3-1.5 1.6-1.5h1.3V4.9c-.3 0-1.1-.1-2-.1-2 0-3.4 1.2-3.4 3.5V11H8.5v3H11v7h2.5Z" />
    </svg>
  );
}

export function SellerCard({
  seller,
  products,
  lang,
  card = false,
  directory = false,
}: {
  seller: Seller;
  products?: number;
  lang: Lang;
  card?: boolean;
  directory?: boolean;
}) {
  const { t, num, prefix } = i18nFor(lang);

  if (directory) {
    const channels = sellerChannels(seller);
    const area = sellerAreaLabel(seller, lang);
    const hasCod = seller.delivery?.cod === true;
    const hasPickup = seller.delivery?.pickup !== null && seller.delivery?.pickup !== undefined && seller.delivery?.pickup !== false;

    return (
      <Link
        href={`${prefix}/seller/${seller.id}/`}
        className="group flex h-full flex-col gap-3 rounded-md border border-line bg-surface p-3.5 shadow-soft transition-[border-color,box-shadow,transform] duration-150 hover:-translate-y-0.5 hover:border-brand/50 hover:shadow-lift sm:p-4"
      >
        <div className="flex items-start gap-3">
          <span className="flex size-12 shrink-0 items-center justify-center rounded-md bg-white p-1.5 ring-1 ring-line-soft transition-transform duration-150 group-hover:scale-105">
            <SellerLogo seller={seller} size={36} onWhite />
          </span>

          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <div className="flex min-w-0 items-center gap-1.5">
              <span className="truncate text-[14.5px] leading-snug font-bold text-ink transition-colors group-hover:text-brand-text sm:text-[15px]">
                {seller.name}
              </span>
              {seller.verified && <VerifiedBadge verified size={16} lang={lang} />}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {channels.online && (
                <span className="inline-flex items-center gap-1 rounded-xs bg-brand-soft px-1.5 py-0.5 text-[11px] leading-none font-semibold text-brand-text ring-1 ring-brand/15">
                  <Globe size={11} aria-hidden="true" />
                  {t.seller.channelOnline}
                </span>
              )}
              {channels.market && (
                <span className="inline-flex items-center gap-1 rounded-xs bg-gold-soft px-1.5 py-0.5 text-[11px] leading-none font-semibold text-gold-text ring-1 ring-gold/25">
                  <Store size={11} aria-hidden="true" />
                  {t.seller.channelMarket}
                </span>
              )}
              {channels.facebook && (
                <span className="inline-flex items-center gap-1 rounded-xs bg-verified/10 px-1.5 py-0.5 text-[11px] leading-none font-semibold text-verified ring-1 ring-verified/20">
                  <FacebookGlyph />
                  {t.seller.channelFacebook}
                </span>
              )}
              {!seller.verified && (
                <span className="inline-flex items-center rounded-xs bg-surface-2 px-1.5 py-0.5 text-[11px] leading-none font-medium text-dim ring-1 ring-line">
                  {t.seller.unverified}
                </span>
              )}
            </div>
          </div>

          <ChevronRight
            size={17}
            className="mt-1 shrink-0 text-faint transition-[color,transform] group-hover:translate-x-0.5 group-hover:text-brand-text"
            aria-hidden="true"
          />
        </div>

        <div className="mt-auto flex items-center justify-between gap-2 border-t border-line-soft/80 pt-2.5 text-xs">
          <span className="flex min-w-0 items-center gap-1 text-dim">
            {area ? (
              <>
                <MapPin size={12} className="shrink-0 text-dim" aria-hidden="true" />
                <span className="truncate">{area}</span>
              </>
            ) : (
              <span className="truncate text-dim">{t.sellerKind[seller.kind]}</span>
            )}
          </span>

          <div className="flex shrink-0 items-center gap-1.5">
            {hasCod && (
              <span className="inline-flex items-center gap-0.5 rounded-xs bg-ok-soft px-1.5 py-0.5 text-[11px] leading-tight font-semibold text-ok">
                <Banknote size={11} aria-hidden="true" />
                {t.seller.codBadge}
              </span>
            )}
            {hasPickup && (
              <span className="inline-flex items-center rounded-xs bg-surface-2 px-1.5 py-0.5 text-[11px] leading-tight font-semibold text-dim">
                {t.seller.pickupBadge}
              </span>
            )}
            {products ? (
              <span className="font-semibold whitespace-nowrap text-ink tabular-nums">
                {t.seller.products(num(products))}
              </span>
            ) : null}
          </div>
        </div>
      </Link>
    );
  }

  const [area, ...more] = splitList(seller.area);
  return (
    <Link
      href={`${prefix}/seller/${seller.id}/`}
      className={`group flex items-center gap-3 transition-[border-color,background-color,box-shadow,transform] duration-150 ${
        card
          ? "h-full rounded-sm border border-line bg-surface px-3.5 py-3 shadow-soft hover:-translate-y-px hover:border-brand/45 hover:shadow-lift"
          : "px-4 py-3 hover:bg-surface-2"
      }`}
    >
      <SellerLogo seller={seller} size={card ? 40 : 38} />
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="flex min-w-0 items-center gap-1.5">
          <span className="truncate text-[13.5px] font-semibold text-ink transition-colors group-hover:text-brand-text sm:text-[14px]">
            {seller.name}
          </span>
          <VerifiedBadge verified={seller.verified} lang={lang} />
        </span>
        <span className="truncate text-[11.5px] text-dim sm:text-[12px]">
          {[
            t.sellerKind[seller.kind],
            area && (more.length ? `${area} +${num(more.length)}` : area),
            products ? t.seller.products(num(products)) : null,
          ]
            .filter(Boolean)
            .join(" · ")}
        </span>
      </span>
      <ChevronRight
        size={17}
        className="shrink-0 text-dim transition-[color,transform] group-hover:translate-x-0.5 group-hover:text-brand-text"
        aria-hidden="true"
      />
    </Link>
  );
}
