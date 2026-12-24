import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { i18nFor } from "@/i18n/site";
import type { Lang } from "@/lib/preferences";
import type { Seller } from "@/types/catalog";
import { splitList } from "@/utils/format";
import { SellerLogo } from "./SellerLogo";
import { VerifiedBadge } from "./VerifiedBadge";

export function SellerCard({ seller, products, lang }: { seller: Seller; products?: number; lang: Lang }) {
  const { t, num, prefix } = i18nFor(lang);
  const [area, ...more] = splitList(seller.area);
  return (
    <Link href={`${prefix}/seller/${seller.id}/`} className="group flex items-center gap-3 px-4 py-3 transition-colors hover:bg-surface-2">
      <SellerLogo seller={seller} size={36} />
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="flex min-w-0 items-center gap-1.5">
          <span className="truncate font-semibold text-ink transition-colors group-hover:text-brand-text">{seller.name}</span>
          <VerifiedBadge verified={seller.verified} lang={lang} />
        </span>
        <span className="truncate text-xs text-dim">{[t.sellerKind[seller.kind], area && (more.length ? `${area} +${num(more.length)}` : area), products ? t.seller.products(num(products)) : null].filter(Boolean).join(" · ")}</span>
      </span>
      <ChevronRight size={17} className="shrink-0 text-dim transition-[color,transform] group-hover:translate-x-0.5 group-hover:text-brand-text" aria-hidden="true" />
    </Link>
  );
}
