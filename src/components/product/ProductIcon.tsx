"use client";

/* eslint-disable @next/next/no-img-element */
import { Laptop, Smartphone, Sparkles, Tablet, Watch } from "lucide-react";
import { useState } from "react";
import type { Product } from "@/types/catalog";

const ICONS = { mobile: Smartphone, laptop: Laptop, tablet: Tablet, watch: Watch, skincare: Sparkles };

const iconKind = (product: Product): keyof typeof ICONS => (product.category in ICONS ? (product.category as keyof typeof ICONS) : "mobile");

const BOXES = {
  xs: "size-9 rounded-sm",
  sm: "size-12 rounded-sm",
  md: "size-16 rounded-md",
  lg: "size-20 rounded-md",
  fill: "size-full rounded-md",
};

const PADS = {
  xs: "p-1",
  sm: "p-1",
  md: "p-1.5",
  lg: "p-2",
  fill: "p-3",
};

const ICON_SIZE = { xs: 18, sm: 22, md: 28, lg: 40, fill: 48 };

export function ProductIcon({ product, size = "md", plain = false }: { product: Product; size?: keyof typeof BOXES; plain?: boolean }) {
  // ভাঙা ছবি (মরা হোস্ট, 403) বাদ দিয়ে পরেরটা; সব ভাঙলে নিচে ক্যাটাগরির আইকন
  const [broken, setBroken] = useState<ReadonlySet<string>>(new Set());
  const src = (product.images ?? []).find((image) => !broken.has(image));
  const markBroken = (image: string) =>
    setBroken((prev) => {
      if (prev.has(image)) return prev;
      const next = new Set(prev);
      next.add(image);
      return next;
    });
  if (src) {
    return (
      <img
        ref={(el) => {
          // hydration-এর আগে ভাঙলে onError মিস হয় — mount-এই ধরে ফেলা
          if (el?.complete && el.naturalWidth === 0) markBroken(src);
        }}
        src={src}
        alt={product.commodity ? product.name : `${product.brand} ${product.name}`}
        loading="lazy"
        referrerPolicy="no-referrer"
        onError={() => markBroken(src)}
        className={`shrink-0 object-contain ${plain ? "" : "rounded-sm bg-surface ring-1 ring-line"} ${BOXES[size]} ${PADS[size]}`}
      />
    );
  }
  const Icon = ICONS[iconKind(product)];
  return (
    <span className={`flex shrink-0 items-center justify-center text-faint ${plain ? "" : "rounded-sm bg-surface ring-1 ring-line"} ${BOXES[size]}`}>
      <Icon size={ICON_SIZE[size]} strokeWidth={1.6} aria-hidden="true" />
    </span>
  );
}
