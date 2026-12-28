"use client";

import { useSyncExternalStore } from "react";
import { createStore } from "@/lib/create-store";
import type { Lang } from "@/lib/preferences";
import { showToast } from "@/lib/toast";
import { syncAlert } from "@/services/price-alerts";

const STORAGE_KEY = "saved-products";
const NONE: string[] = [];

function readSaved(): string[] {
  if (typeof window === "undefined") return NONE;
  try {
    const value = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
    return Array.isArray(value) ? value : NONE;
  } catch {
    return NONE;
  }
}

const savedStore = createStore(readSaved());
const subscribeSaved = savedStore.subscribe;

interface ToggleText {
  saved: string;
  removed: string;
  saveFailed: string;
}

export function toggleSaved(slug: string, text: ToggleText, lang: Lang) {
  const slugs = savedStore.get();
  const saved = slugs.includes(slug);
  const next = saved ? slugs.filter((s) => s !== slug) : [slug, ...slugs];
  savedStore.set(next);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    savedStore.set(slugs);
    showToast(text.saveFailed);
    return;
  }
  showToast(saved ? text.removed : text.saved);
  const sync = () => syncAlert(slug, !saved, lang).catch(() => {});
  if (typeof window !== "undefined" && "requestIdleCallback" in window) {
    window.requestIdleCallback(sync, { timeout: 1500 });
  } else {
    setTimeout(sync, 250);
  }
}

// একটা বোতাম শুধু নিজের স্লাগের সেভ অবস্থা ধরে; অন্য পণ্য সেভ করলে বাকি ১৪০ বোতাম রি-রেন্ডার হয় না
export function useSavedState(slug: string) {
  return useSyncExternalStore(
    subscribeSaved,
    () => savedStore.get().includes(slug),
    () => false,
  );
}

export function clearSaved(text: { cleared: string; saveFailed: string }, lang: Lang) {
  const previous = savedStore.get();
  if (!previous.length) return;
  savedStore.set(NONE);
  try {
    localStorage.setItem(STORAGE_KEY, "[]");
  } catch {
    savedStore.set(previous);
    showToast(text.saveFailed);
    return;
  }
  showToast(text.cleared);
  const sync = () => {
    for (const slug of previous) syncAlert(slug, false, lang).catch(() => {});
  };
  if (typeof window !== "undefined" && "requestIdleCallback" in window) {
    window.requestIdleCallback(sync, { timeout: 1500 });
  } else {
    setTimeout(sync, 250);
  }
}

export function useSaved() {
  const slugs = useSyncExternalStore(savedStore.subscribe, savedStore.get, () => NONE);
  return { slugs, isSaved: (slug: string) => slugs.includes(slug), toggle: toggleSaved };
}
