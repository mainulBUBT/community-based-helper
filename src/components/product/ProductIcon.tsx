/* eslint-disable @next/next/no-img-element */
import {
  Baby,
  BatteryCharging,
  Camera,
  Coffee,
  Cpu,
  Droplets,
  Fan,
  Footprints,
  HardDrive,
  Headphones,
  Laptop,
  MemoryStick,
  Monitor,
  Package,
  Palette,
  PenTool,
  Router,
  Scissors,
  Smartphone,
  Snowflake,
  Sparkles,
  Speaker,
  Tablet,
  Watch,
  type LucideIcon,
} from "lucide-react";
import type { ProductVisual } from "@/types/catalog";
import { responsiveImage } from "@/utils/image";

const ICONS: Record<string, LucideIcon> = {
  mobile: Smartphone,
  laptop: Laptop,
  tablet: Tablet,
  desktop: Cpu,
  "graphics-card": Cpu,
  ram: MemoryStick,
  monitor: Monitor,
  watch: Watch,
  audio: Headphones,
  speaker: Speaker,
  ssd: HardDrive,
  "power-bank": BatteryCharging,
  charger: BatteryCharging,
  "charger-fan": Fan,
  "water-purifier": Droplets,
  "electric-kettle": Coffee,
  router: Router,
  camera: Camera,
  stylus: PenTool,
  skincare: Sparkles,
  makeup: Palette,
  trimmer: Scissors,
  sneakers: Footprints,
  baby: Baby,
  diapers: Baby,
  "baby-care": Baby,
  honey: Package,
  dates: Package,
  "date-jaggery": Package,
  "organic-foods": Package,
  winter: Snowflake,
};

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
const PIXELS = { xs: 36, sm: 48, md: 64, lg: 80, fill: 400 };
const WIDTHS = {
  xs: [48, 96],
  sm: [64, 128],
  md: [96, 192],
  lg: [128, 256],
  fill: [160, 320, 480, 640],
};
const SRC_WIDTH = { xs: 96, sm: 128, md: 192, lg: 256, fill: 480 };
const SIZES = {
  xs: "36px",
  sm: "48px",
  md: "64px",
  lg: "80px",
  fill: "(min-width: 1024px) 240px, (min-width: 640px) 30vw, 48vw",
};

export function ProductGlyph({ category, size = 40 }: { category: string; size?: number }) {
  const Icon = ICONS[category] ?? Package;
  return <Icon size={size} strokeWidth={1.6} aria-hidden="true" />;
}

export function ProductIcon({ product, size = "md", plain = false }: { product: ProductVisual; size?: keyof typeof BOXES; plain?: boolean }) {
  const image = responsiveImage(product.images, SRC_WIDTH[size], WIDTHS[size], SIZES[size]);
  const fallback = (
    <span
      data-fb-fallback={image ? "" : undefined}
      style={image ? { display: "none" } : undefined}
      className={`flex shrink-0 items-center justify-center text-faint ${plain ? "" : "rounded-sm bg-surface ring-1 ring-line"} ${BOXES[size]}`}
    >
      <ProductGlyph category={product.category} size={ICON_SIZE[size]} />
    </span>
  );
  if (!image) return fallback;
  return (
    <>
      <img
        src={image.src}
        srcSet={image.srcset}
        sizes={image.sizes}
        data-fb={image.fallback}
        width={PIXELS[size]}
        height={PIXELS[size]}
        alt={product.commodity ? product.name : `${product.brand} ${product.name}`}
        loading="lazy"
        decoding="async"
        referrerPolicy="no-referrer"
        className={`shrink-0 object-contain ${plain ? "" : "rounded-sm bg-surface ring-1 ring-line"} ${BOXES[size]} ${PADS[size]}`}
      />
      {fallback}
    </>
  );
}
