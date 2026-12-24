"use client";

import { ChevronDown } from "lucide-react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { BRAND_MIN_PRODUCTS } from "@/config/brands";
import { useI18n } from "@/hooks/useI18n";
import { listSummaries } from "@/services/catalog";
import type { ProductSummary } from "@/types/catalog";
import { byBrandCount, groupBrands } from "@/utils/brands";
import { brandPath } from "@/utils/url";

const CategoryMenuPanel = dynamic(() => import("./CategoryMenuPanel"), { ssr: false });

// তালিকার নিচে আরও থাকলে হালকা ছায়া; শেষে পৌঁছালে এটাই শেষ সারির নিচে ফাঁকা জায়গা
const SCROLL_FADE = "pointer-events-none sticky bottom-0 h-6 shrink-0 bg-gradient-to-t from-surface";

// ব্র্যান্ড আর তার পণ্যের সংখ্যা (স্লাগ ধরে এক করা), বেশি পণ্য আগে; কমোডিটি বাদ
const byCount = (summaries: ProductSummary[]) => groupBrands(summaries).sort(byBrandCount);

const initial = (brand: string) => {
  const letter = brand.charAt(0).toUpperCase();
  return /[A-Z]/.test(letter) ? letter : "#";
};

function useSummaries(enabled: boolean) {
  const [items, setItems] = useState<ProductSummary[] | null>(null);
  useEffect(() => {
    if (enabled && !items) listSummaries().then(setItems, () => setItems([]));
  }, [enabled, items]);
  return items ?? [];
}

function Dropdown({ label, children }: { label: string; children: (close: () => void) => ReactNode }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const ref = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [seen, setSeen] = useState(pathname);
  if (seen !== pathname) {
    setSeen(pathname);
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && setOpen(false);
    const onClick = (event: MouseEvent) => !ref.current?.contains(event.target as Node) && setOpen(false);
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onClick);
    };
  }, [open]);

  const show = () => {
    clearTimeout(timer.current);
    setOpen(true);
  };
  const hide = () => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setOpen(false), 150);
  };

  return (
    <div ref={ref} onMouseEnter={show} onMouseLeave={hide} className="static">
      <button
        type="button"
        aria-expanded={open}
        onClick={show}
        className={`flex h-16 items-center gap-1 border-b-2 px-1 text-[13.5px] font-semibold transition-colors ${open ? "border-brand text-brand-text" : "border-transparent text-ink hover:text-brand-text"}`}
      >
        {label}
        <ChevronDown size={15} className={`transition-transform ${open ? "rotate-180" : ""}`} aria-hidden="true" />
      </button>
      {open && (
        <div className="absolute inset-x-0 top-full z-50 max-h-[calc(100dvh-4rem)] overflow-y-auto overscroll-contain border-t border-line-soft bg-surface shadow-lg">
          <div className="page-container py-5">{children(() => setOpen(false))}</div>
        </div>
      )}
    </div>
  );
}

export function CategoryMenu() {
  const { t } = useI18n();
  const [opened, setOpened] = useState(false);
  const summaries = useSummaries(opened);

  return (
    <div onMouseEnter={() => setOpened(true)} onFocus={() => setOpened(true)}>
      <Dropdown label={t.nav.categories}>
        {(close) => <CategoryMenuPanel summaries={summaries} close={close} />}
      </Dropdown>
    </div>
  );
}

export function BrandMenu() {
  const { t, num, prefix } = useI18n();
  const [opened, setOpened] = useState(false);
  const [query, setQuery] = useState("");
  const [letter, setLetter] = useState<string | null>(null);
  const summaries = useSummaries(opened);
  const brands = byCount(summaries).sort((a, b) => a.name.localeCompare(b.name, "en", { sensitivity: "base" }));
  const letters = [...new Set(brands.map((b) => initial(b.name)))];
  const needle = query.trim().toLowerCase();
  const shown = brands.filter((b) => (needle ? b.name.toLowerCase().includes(needle) : !letter || initial(b.name) === letter));
  const chip = (on: boolean) =>
    `flex h-7 min-w-7 items-center justify-center rounded-md px-1.5 text-xs font-semibold ${on ? "bg-brand text-white" : "text-dim hover:bg-surface-2 hover:text-ink"}`;

  return (
    <div onMouseEnter={() => setOpened(true)} onFocus={() => setOpened(true)}>
      <Dropdown label={t.nav.brands}>
        {(close) => (
          <div className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-[11px] font-semibold tracking-wider text-dim uppercase">
                {t.megaMenu.allBrands} · {num(brands.length)}
              </span>
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t.megaMenu.findBrand}
                aria-label={t.megaMenu.findBrand}
                className="h-9 w-64 rounded-md border border-line bg-surface px-3 text-sm outline-none focus:border-brand"
              />
            </div>
            <div className="flex flex-wrap gap-0.5" role="group" aria-label={t.megaMenu.byLetter}>
              <button type="button" onClick={() => setLetter(null)} className={chip(!letter && !needle)}>
                {t.megaMenu.allLetters}
              </button>
              {letters.map((l) => (
                <button key={l} type="button" onClick={() => { setLetter(l); setQuery(""); }} className={chip(letter === l && !needle)}>
                  {l}
                </button>
              ))}
            </div>
            <div className="max-h-[min(440px,calc(100dvh-15rem))] overflow-y-auto overscroll-contain pr-1">
              {shown.length ? (
                <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4 lg:grid-cols-6 xl:grid-cols-7">
                  {shown.map(({ slug, name, count }) => (
                    <Link
                      key={slug}
                      href={count >= BRAND_MIN_PRODUCTS ? brandPath(prefix, name) : `${prefix}/search/?brand=${encodeURIComponent(name)}`}
                      onClick={close}
                      className="flex items-center gap-2 rounded-md border border-line-soft px-2.5 py-1.5 text-sm font-semibold hover:border-brand hover:text-brand"
                    >
                      <span className="flex-1 truncate">{name}</span>
                      <span className="text-xs font-normal text-dim">{num(count)}</span>
                    </Link>
                  ))}
                </div>
              ) : (
                <p className="py-6 text-center text-sm text-dim">{t.megaMenu.noBrand}</p>
              )}
              <div aria-hidden="true" className={SCROLL_FADE} />
            </div>
          </div>
        )}
      </Dropdown>
    </div>
  );
}
