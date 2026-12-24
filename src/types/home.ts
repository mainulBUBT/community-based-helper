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
}

export interface SpotlightCategory {
  slug: string;
  name: string;
  nameEn: string;
  icon: string;
  total: number;
}

export interface SpotlightData {
  slug: string;
  total: number;
  items: CardSummary[];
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

export interface HomeDiscountSeller {
  id: string;
  name: string;
  website: string | null;
  logo?: string | null;
}

export interface HomeDiscountItem {
  card: CardSummary;
  discountPct: number;
  saveAmount: number;
  categoryLabel: string;
  categoryLabelEn: string;
  cheapestSeller: HomeDiscountSeller | null;
  variantId?: string;
}

export interface HomeDiscountGroup {
  total: number;
  minPct: number;
  maxPct: number;
  items: HomeDiscountItem[];
}

export interface HomeCuratedDeals {
  dealsOfDay: HomeDiscountGroup;
  laptops: HomeDiscountGroup;
  budgetMobiles: HomeDiscountGroup;
  skincare: HomeDiscountGroup;
  everyday: HomeDiscountGroup;
}

export interface HomeData {
  settings: SiteSettings;
  comparisons: ComparePickData[];
  tiles: CategoryTileData[];
  totalModels: number;
  rows: HomeRowData[];
  deals: HomeDealData[];
  curatedDeals: HomeCuratedDeals;
  spotlight: {
    categories: SpotlightCategory[];
    initial: SpotlightData | null;
  };
  brands: string[];
  sellers: Seller[];
}
