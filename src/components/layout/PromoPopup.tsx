"use client";

/* eslint-disable @next/next/no-img-element */
import { X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { useI18n } from "@/hooks/useI18n";
import { normalizePath, POPUP_SEEN_KEY } from "@/lib/popup";
import { trackEvent } from "@/services/analytics";
import type { SiteSettings } from "@/types/admin";

const remember = (image: string) => {
  try {
    sessionStorage.setItem(POPUP_SEEN_KEY, image);
  } catch {
    // storage বন্ধ থাকলেও পপআপ একবার দেখানো চলে
  }
};
const isSeen = (image: string) => {
  try {
    return sessionStorage.getItem(POPUP_SEEN_KEY) === image;
  } catch {
    return false;
  }
};
const forget = (image: string) => {
  try {
    if (sessionStorage.getItem(POPUP_SEEN_KEY) === image) sessionStorage.removeItem(POPUP_SEEN_KEY);
  } catch {}
};

export function PromoPopup({
  settings,
}: {
  settings: Pick<SiteSettings, "popupEnabled" | "popupImage" | "popupLink" | "popupAlt">;
}) {
  const { t, prefix } = useI18n();
  const pathname = usePathname();
  const { popupEnabled, popupImage: image, popupLink: link, popupAlt: alt } = settings;
  const href = link?.startsWith("/") ? `${prefix}${link}` : link;
  const available = Boolean(popupEnabled && image && href);
  // static HTML-এ পপআপ আগেই থাকে, যাতে ছবিটা প্রথম পেইন্টেই আসে (LCP); কে দেখবে না সেটা নিচের effect ঠিক করে
  const [open, setOpen] = useState(available);
  const imgRef = useRef<HTMLImageElement>(null);
  const recorded = useRef<string | null>(null);
  const targetPath = Boolean(available && href?.startsWith("/") && normalizePath(pathname) === normalizePath(href));

  const recordView = useCallback(() => {
    if (!image || recorded.current === image) return;
    recorded.current = image;
    remember(image);
    trackEvent("popup-view", pathname);
  }, [image, pathname]);

  const closeBroken = useCallback(() => {
    if (image) forget(image);
    setOpen(false);
  }, [image]);

  useEffect(() => {
    if (!open || !available || !image) return;
    if (targetPath) {
      remember(image);
      document.documentElement.dataset.popupSkip = "1";
      return;
    }
    if (recorded.current !== image && isSeen(image)) {
      document.documentElement.dataset.popupSkip = "1";
      return;
    }
    const poster = imgRef.current;
    if (!poster?.complete) return;
    if (poster.naturalWidth === 0) {
      forget(image);
      document.documentElement.dataset.popupSkip = "1";
      return;
    }
    recordView();
  }, [open, available, targetPath, image, pathname, recordView]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  if (!open || !image || !href) return null;
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={alt ?? undefined}
      onClick={(event) => event.target === event.currentTarget && setOpen(false)}
      className="promo-popup fixed inset-0 z-[75] flex items-center justify-center bg-black/65 p-4"
    >
      <div className="relative flex max-h-[calc(100dvh-2rem)] w-fit max-w-[min(92vw,420px)] flex-col items-end gap-2">
        <button
          type="button"
          aria-label={t.common.close}
          onClick={() => setOpen(false)}
          className="flex size-10 shrink-0 items-center justify-center rounded-full bg-surface text-ink shadow-lift ring-1 ring-black/10 transition-transform hover:scale-105"
        >
          <X size={20} aria-hidden="true" />
        </button>
        <Link
          href={href}
          prefetch={false}
          onClick={() => { trackEvent("popup-click", pathname); setOpen(false); }}
          className="block max-h-[calc(100dvh-5.5rem)] overflow-hidden rounded-2xl shadow-2xl"
        >
          <img
            ref={(el) => {
              imgRef.current = el;
              // hydration-এর আগে ভেঙে গেলে onError মিস হয় — mount-এই ধরে ফেলা
              if (el?.complete && el.naturalWidth === 0) closeBroken();
            }}
            src={image}
            alt={alt ?? ""}
            width={1080}
            height={1350}
            fetchPriority="high"
            decoding="async"
            onLoad={recordView}
            onError={closeBroken}
            className="block h-auto max-h-[calc(100dvh-5.5rem)] w-auto max-w-full object-contain"
          />
        </Link>
      </div>
    </div>
  );
}
