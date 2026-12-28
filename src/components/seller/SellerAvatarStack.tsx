import { i18nFor } from "@/i18n/site";
import type { Lang } from "@/lib/preferences";
import type { SellerPreview } from "@/types/catalog";
import { SellerLogo } from "./SellerLogo";

const MAX_AVATARS = 3;

export function SellerAvatarStack({
  sellers,
  total,
  lang,
  size = 20,
  inStock = true,
  loading,
}: {
  sellers?: SellerPreview[];
  total: number;
  lang: Lang;
  size?: number;
  inStock?: boolean;
  loading?: "lazy" | "eager";
}) {
  const { t, num } = i18nFor(lang);
  const visible = (sellers ?? []).slice(0, MAX_AVATARS);
  const remaining = Math.max(0, total - visible.length);

  if (!visible.length) {
    return (
      <span className="inline-flex min-w-0 items-center gap-1.5 text-xs font-medium whitespace-nowrap text-dim">
        <span
          className={`size-1.5 shrink-0 rounded-full ${inStock ? "bg-ok" : "bg-faint"}`}
          aria-hidden="true"
        />
        <span className="truncate">{t.home.shopsAt(num(total))}</span>
      </span>
    );
  }

  return (
    <span
      className="inline-flex min-w-0 items-center gap-1.5"
      title={t.home.shopsAt(num(total))}
      aria-label={t.home.shopsAt(num(total))}
    >
      <span className="flex shrink-0 items-center -space-x-1.5">
        {visible.map((seller) => (
          <span
            key={seller.id}
            style={{ width: size, height: size }}
            className="flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-white p-[1px] ring-1 ring-line"
          >
            <SellerLogo seller={seller} size={size - 2} loading={loading} plain />
          </span>
        ))}
      </span>
      <span className="truncate text-xs font-medium whitespace-nowrap text-dim tabular-nums">
        {remaining > 0 ? t.home.moreShopCount(num(remaining)) : t.home.shopCount(num(total))}
      </span>
    </span>
  );
}
