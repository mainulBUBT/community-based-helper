/* eslint-disable @next/next/no-img-element */
export interface SellerLogoData {
  name: string;
  logo?: string | null;
  website?: string | null;
}

const favicon = (website: string | null | undefined) => {
  if (!website) return null;
  try {
    return `https://www.google.com/s2/favicons?domain=${new URL(website).host}&sz=64`;
  } catch {
    return null;
  }
};

// নিজের লোগো (build এ public/sellers থেকে জানা) আগে, না পেলে Google favicon, তাও না হলে নামের প্রথম অক্ষর
export function SellerLogo({
  seller,
  size = 28,
  loading,
  plain = false,
  onWhite = false,
}: {
  seller: SellerLogoData;
  size?: number;
  loading?: "lazy" | "eager";
  plain?: boolean;
  onWhite?: boolean;
}) {
  const sources = [seller.logo, favicon(seller.website)].filter((src): src is string => Boolean(src));
  const [src, ...rest] = sources;
  const radius = plain ? "rounded-full" : "rounded-md";
  const fontSize = Math.max(9, Math.round(size * 0.58));

  const fallback = (
    <span
      data-fb-fallback={src ? "" : undefined}
      aria-hidden="true"
      style={src ? { display: "none", width: size, height: size, fontSize } : { width: size, height: size, fontSize }}
      className={`flex shrink-0 items-center justify-center ${radius} bg-brand-soft leading-none font-bold text-brand-text`}
    >
      {seller.name.trim().slice(0, 1)}
    </span>
  );

  if (!src) return fallback;

  const imgLoading = loading ?? "lazy";

  return (
    <>
      <img
        src={src}
        data-fb={rest.length ? JSON.stringify(rest) : undefined}
        alt=""
        width={size}
        height={size}
        loading={imgLoading}
        decoding="async"
        className={`shrink-0 ${radius} object-contain ${plain || onWhite ? "bg-white" : "bg-surface ring-1 ring-line"}`}
        style={{ width: size, height: size }}
      />
      {fallback}
    </>
  );
}
