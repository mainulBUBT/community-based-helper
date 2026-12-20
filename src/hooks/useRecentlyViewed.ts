"use client";

import { useEffect, useSyncExternalStore } from "react";
import { createStore } from "@/lib/create-store";
import type { CardSummary } from "@/types/catalog";

const STORAGE_KEY = "recently-viewed";
const LIMIT = 12;

export interface ViewedProduct {
  slug: string;
  name: string;
  category: string;
  card?: CardSummary;
}

const NONE: ViewedProduct[] = [];

const isCard = (value: unknown): value is CardSummary => {
  if (typeof value !== "object" || value === null) return false;
  const product = (value as CardSummary).product;
  return (
    typeof product === "object" &&
    product !== null &&
    typeof product.slug === "string" &&
    typeof product.name === "string" &&
    typeof product.brand === "string" &&
    typeof product.category === "string"
  );
};

const isViewed = (value: unknown): value is ViewedProduct => {
  if (typeof value !== "object" || value === null) return false;
  const item = value as ViewedProduct;
  return (
    typeof item.slug === "string" &&
    typeof item.name === "string" &&
    typeof item.category === "string" &&
    (item.card === undefined || isCard(item.card))
  );
};

function readViewed(): ViewedProduct[] {
  if (typeof window === "undefined") return NONE;
  try {
    const value = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
    return Array.isArray(value) ? value.filter(isViewed).slice(0, LIMIT) : NONE;
  } catch {
    return NONE;
  }
}

const viewedStore = createStore(readViewed());

function remember(viewed: ViewedProduct) {
  const next = [viewed, ...viewedStore.get().filter((v) => v.slug !== viewed.slug)].slice(0, LIMIT);
  viewedStore.set(next);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {}
}

export function useRecordView(card: CardSummary) {
  const { slug, name, category } = card.product;
  useEffect(() => remember({ slug, name, category, card }), [slug, name, category, card]);
}

export function useRecentlyViewed() {
  return useSyncExternalStore(viewedStore.subscribe, viewedStore.get, () => NONE);
}
