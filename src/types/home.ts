import type { SiteSettings } from "./admin";
import type { CardSummary, Seller } from "./catalog";

export interface CategoryTileData {
  slug: string;
  name: string;
  nameEn: string;
  icon: string;
  collection: boolean;
  count: number;
}

export interface HomeRowData {
  slug: string;
  name: string;
  nameEn: string;
  total: number;
  items: CardSummary[];
}

export interface HomeDealData {
  card: CardSummary;
  from: number;
  amount: number;
  daysAgo: number;
  discountPct: number;
  variantId: string;
  cheapestOffer: DiscountTierOffer | null;
}

export interface SpotlightCategory {
  slug: string;
  name: string;
  nameEn: string;
  icon: string;
  total: number;
}

export interface SpotlightSeller {
  id: string;
  name: string;
  website: string | null;
  logo?: string | null;
}

export interface SpotlightItem extends CardSummary {
  cheapestSeller?: SpotlightSeller | null;
}

export interface SpotlightData {
  slug: string;
  total: number;
  items: SpotlightItem[];
}

export interface CompareOfferData {
  id: string;
  price: number;
  inStock: boolean | null;
  seller: {
    id: string;
    name: string;
    website: string | null;
    logo?: string | null;
  };
}

export interface ComparePickData {
  summary: CardSummary;
  offers: CompareOfferData[];
  sellerTotal: number;
  variantId: string;
  variantLabel: string;
}

export interface DiscountTierOffer {
  price: number;
  inStock: boolean | null;
  seller: {
    id: string;
    name: string;
    website: string | null;
    logo?: string | null;
  };
}

export interface DiscountTierItem {
  card: CardSummary;
  discountPct: number;
  saveAmount: number;
  highest: number | null;
  variantId: string;
  variantLabel: string;
  topOffers: DiscountTierOffer[];
}

export interface DiscountTierBucket {
  total: number;
  items: DiscountTierItem[];
}

export interface DiscountTierCategoryData extends DiscountTierBucket {
  slug: string;
  name: string;
  nameEn: string;
  icon: string;
}

export interface DiscountTiersData {
  tier10: DiscountTierBucket;
  tier20Categories: DiscountTierCategoryData[];
  tier30: DiscountTierBucket;
  tier40: DiscountTierBucket;
}

export interface HomeBrandData {
  slug: string;
  name: string;
  count: number;
  maxOff: number;
}

export interface HomeData {
  settings: SiteSettings;
  comparisons: ComparePickData[];
  tiles: CategoryTileData[];
  totalModels: number;
  rows: HomeRowData[];
  deals: HomeDealData[];
  discountTiers: DiscountTiersData;
  spotlight: {
    categories: SpotlightCategory[];
    initial: SpotlightData | null;
  };
  brands: string[];
  brandCards?: HomeBrandData[];
  sellers: Seller[];
}
