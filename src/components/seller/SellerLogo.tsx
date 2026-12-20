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
export function SellerLogo({ seller, size = 28 }: { seller: SellerLogoData; size?: number }) {
  const sources = [seller.logo, favicon(seller.website)].filter((src): src is string => Boolean(src));
  const [src, ...rest] = sources;

  const fallback = (
    <span
      data-fb-fallback={src ? "" : undefined}
      aria-hidden="true"
      style={src ? { display: "none", width: size, height: size } : { width: size, height: size }}
      className="flex shrink-0 items-center justify-center rounded-md bg-brand-soft text-sm font-bold text-brand"
    >
      {seller.name.trim().slice(0, 1)}
    </span>
  );

  if (!src) return fallback;

  return (
    <>
      <img
        src={src}
        data-fb={rest.length ? JSON.stringify(rest) : undefined}
        alt=""
        width={size}
        height={size}
        loading="lazy"
        className="shrink-0 rounded-md bg-surface object-contain ring-1 ring-line"
        style={{ width: size, height: size }}
      />
      {fallback}
    </>
  );
}
