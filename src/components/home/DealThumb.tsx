/* eslint-disable @next/next/no-img-element */
import { ProductGlyph, ProductIcon } from "@/components/product/ProductIcon";
import type { CardSummary } from "@/types/catalog";
import { responsiveImage } from "@/utils/image";

export function DealThumb({
  product,
  sizes,
  size = 240,
  padding = "p-1.5",
}: {
  product: CardSummary["product"];
  sizes: string;
  size?: number;
  padding?: string;
}) {
  const image = responsiveImage(product.images, size, [120, 240, 360], sizes);
  if (!image) {
    return (
      <div className="flex size-full items-center justify-center">
        <ProductIcon product={product} size="sm" plain />
      </div>
    );
  }
  return (
    <>
      <img
        src={image.src}
        srcSet={image.srcset}
        sizes={image.sizes}
        data-fb={image.fallback}
        width={size}
        height={size}
        alt={product.commodity ? product.name : `${product.brand} ${product.name}`}
        loading="lazy"
        decoding="async"
        referrerPolicy="no-referrer"
        className={`size-full max-h-full max-w-full object-contain transition-transform duration-300 group-hover:scale-[1.05] ${padding}`}
      />
      <span
        data-fb-fallback=""
        style={{ display: "none" }}
        className="flex size-9 items-center justify-center text-faint"
      >
        <ProductGlyph category={product.category} size={22} />
      </span>
    </>
  );
}

export const formatSaved = (amount: number, lang: "bn" | "en", formatTaka: (n: number, l: "bn" | "en") => string) =>
  formatTaka(amount, lang).replace("৳", "");

export const itemHref = (prefix: string, slug: string, variantId?: string) =>
  variantId ? `${prefix}/product/${slug}/?v=${variantId}` : `${prefix}/product/${slug}/`;
