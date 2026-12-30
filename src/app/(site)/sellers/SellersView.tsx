"use client";

import { RotateCcw, Search, SearchX } from "lucide-react";
import { useMemo, useState } from "react";
import { SectionEyebrow } from "@/components/home/Shelf";
import { SellerCard } from "@/components/seller/SellerCard";
import { EmptyState } from "@/components/ui/EmptyState";
import { ShareButton } from "@/components/ui/ShareButton";
import { useI18n } from "@/hooks/useI18n";
import type { Seller } from "@/types/catalog";
import { sellerChannels } from "@/utils/seller";

type Filter = "all" | "verified" | "online" | "market" | "facebook" | "allChannels";
type SortBy = "products" | "name";

function matchesFilter(filter: Filter, seller: Seller) {
  if (filter === "all") return true;
  if (filter === "verified") return seller.verified;
  const ch = sellerChannels(seller);
  if (filter === "allChannels") return ch.online && ch.market && ch.facebook;
  return ch[filter];
}

function matchesText(seller: Seller, query: string) {
  if (!query.trim()) return true;
  const haystack = `${seller.name} ${seller.area ?? ""} ${seller.address ?? ""} ${seller.website ?? ""} ${seller.phone ?? ""} ${seller.whatsapp ?? ""}`.toLowerCase();
  const compact = haystack.replace(/[\s-]/g, "");
  return query
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .every((word) => haystack.includes(word) || compact.includes(word));
}

export function SellersView({ sellers: all, counts }: { sellers: Seller[]; counts: Record<string, number> }) {
  const { t, num, lang } = useI18n();
  const [filter, setFilter] = useState<Filter>("all");
  const [sortBy, setSortBy] = useState<SortBy>("products");
  const [query, setQuery] = useState("");

  const stats = useMemo(() => {
    let verified = 0;
    let online = 0;
    let market = 0;
    let facebook = 0;
    let allChannels = 0;
    for (const s of all) {
      if (s.verified) verified += 1;
      const ch = sellerChannels(s);
      if (ch.online) online += 1;
      if (ch.market) market += 1;
      if (ch.facebook) facebook += 1;
      if (ch.online && ch.market && ch.facebook) allChannels += 1;
    }
    return { total: all.length, verified, online, market, facebook, allChannels };
  }, [all]);

  const sellers = useMemo(
    () =>
      all
        .filter((s) => matchesFilter(filter, s) && matchesText(s, query))
        .sort((a, b) => {
          if (sortBy === "name") return a.name.localeCompare(b.name);
          return Number(b.verified) - Number(a.verified) || (counts[b.id] ?? 0) - (counts[a.id] ?? 0) || a.name.localeCompare(b.name);
        }),
    [all, counts, filter, query, sortBy],
  );

  const statItems: { key: Filter; label: string; value: number; tone: string }[] = [
    { key: "all", label: t.seller.statTotal, value: stats.total, tone: "text-ink" },
    { key: "verified", label: t.seller.filterVerified, value: stats.verified, tone: "text-verified" },
    { key: "online", label: t.seller.channelOnline, value: stats.online, tone: "text-brand-text" },
    { key: "market", label: t.seller.channelMarket, value: stats.market, tone: "text-gold-text" },
    { key: "facebook", label: t.seller.channelFacebook, value: stats.facebook, tone: "text-verified" },
  ];

  const hasActiveFilter = filter !== "all" || Boolean(query.trim());

  const reset = () => {
    setFilter("all");
    setQuery("");
  };

  return (
    <div className="flex flex-col gap-4 md:gap-5">
      <header className="relative flex flex-col gap-4 rounded-lg bg-gradient-to-br from-brand-soft/75 via-surface to-surface p-4 shadow-lift ring-1 ring-brand/15 sm:p-5 md:p-6">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden rounded-lg">
          <span
            className="absolute inset-0"
            style={{
              backgroundImage: "radial-gradient(color-mix(in srgb, var(--color-brand) 10%, transparent) 1px, transparent 1px)",
              backgroundSize: "22px 22px",
            }}
          />
          <span className="absolute -top-20 -right-16 size-56 rounded-full border-[30px] border-brand/[0.06]" />
          <span className="absolute -top-8 -right-4 size-32 rounded-full border border-brand/[0.12]" />
        </div>

        <div className="relative z-20 flex items-start justify-between gap-3">
          <div className="flex min-w-0 flex-col gap-1.5">
            <SectionEyebrow>{t.seller.directoryEyebrow}</SectionEyebrow>
            <h1 className="text-xl leading-tight font-bold tracking-tight text-ink sm:text-2xl">{t.seller.title}</h1>
            <p className="text-sm text-dim">{t.seller.summary(num(stats.total), num(stats.verified))}</p>
          </div>
          <ShareButton
            title={t.seo.sellers.title}
            label
            className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-md border-[1.5px] border-brand/60 bg-surface/95 px-3 text-[13px] font-semibold whitespace-nowrap text-brand-text shadow-soft transition-colors hover:border-brand hover:bg-brand-soft"
          />
        </div>

        <div className="relative z-10 grid grid-cols-2 gap-2 min-[460px]:grid-cols-3 md:grid-cols-5 md:gap-2.5">
          {statItems.map(({ key, label, value, tone }) => {
            const active = filter === key;
            const disabled = value === 0 && key !== "all";
            return (
              <button
                key={key}
                type="button"
                disabled={disabled}
                aria-pressed={active}
                onClick={() => setFilter(active && key !== "all" ? "all" : key)}
                className={`flex flex-col items-start gap-0.5 rounded-md border px-3 py-2.5 text-left transition-[border-color,background-color,box-shadow] ${
                  active
                    ? "border-brand bg-brand-soft/80 shadow-soft ring-1 ring-brand/25"
                    : disabled
                      ? "cursor-not-allowed border-line-soft bg-surface/60 opacity-55"
                      : "border-line/80 bg-surface/90 hover:border-brand/45 hover:bg-surface"
                }`}
              >
                <span className={`text-lg leading-none font-bold tabular-nums sm:text-xl ${tone}`}>
                  {num(value)}
                </span>
                <span className="truncate text-xs font-medium text-dim">{label}</span>
              </button>
            );
          })}
        </div>
      </header>

      <section className="flex flex-col gap-2.5 rounded-lg bg-surface p-3 shadow-soft ring-1 ring-line-soft sm:flex-row sm:items-center sm:p-3.5">
        <label className="flex h-11 w-full shrink-0 items-center gap-2 rounded-md border border-line bg-surface-2/60 px-3 focus-within:border-brand focus-within:bg-surface sm:h-10 sm:w-auto sm:min-w-0 sm:flex-1">
          <Search size={17} className="shrink-0 text-dim" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.seller.search}
            aria-label={t.seller.search}
            className="h-full min-w-0 flex-1 bg-transparent text-base text-ink outline-none placeholder:text-dim sm:text-sm"
          />
        </label>

        <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 sm:justify-end">
          {stats.allChannels > 0 && (
            <button
              type="button"
              aria-pressed={filter === "allChannels"}
              onClick={() => setFilter(filter === "allChannels" ? "all" : "allChannels")}
              className={`inline-flex h-10 shrink-0 items-center gap-1.5 rounded-md border px-3 text-[13px] font-semibold whitespace-nowrap transition-colors ${
                filter === "allChannels"
                  ? "border-brand bg-brand text-brand-ink shadow-soft"
                  : "border-line bg-surface text-ink hover:border-brand/60 hover:text-brand-text"
              }`}
            >
              <span>{t.seller.filterAllChannels}</span>
              <span className={`text-xs tabular-nums ${filter === "allChannels" ? "text-brand-ink/85" : "text-dim"}`}>
                {num(stats.allChannels)}
              </span>
            </button>
          )}
          <span className="text-xs font-medium whitespace-nowrap text-dim tabular-nums">
            {t.seller.showing(num(sellers.length), num(stats.total))}
          </span>
          {hasActiveFilter && (
            <button
              type="button"
              onClick={reset}
              className="inline-flex h-10 shrink-0 items-center gap-1 rounded-md border border-line bg-surface px-2.5 text-xs font-semibold text-dim transition-colors hover:border-brand/50 hover:text-ink"
            >
              <RotateCcw size={13} aria-hidden="true" />
              {t.search.clear}
            </button>
          )}
          <label className="flex items-center gap-1.5 text-xs font-medium text-dim">
            <span className="sr-only">{t.seller.sortLabel}</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortBy)}
              className="h-10 rounded-md border border-line bg-surface px-2.5 text-[13px] font-semibold text-ink outline-none focus:border-brand"
            >
              <option value="products">{t.seller.sortProducts}</option>
              <option value="name">{t.seller.sortName}</option>
            </select>
          </label>
        </div>
      </section>

      {sellers.length ? (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {sellers.map((seller) => (
            <SellerCard
              key={seller.id}
              seller={seller}
              products={counts[seller.id]}
              lang={lang}
              directory
            />
          ))}
        </div>
      ) : (
        <EmptyState
          icon={SearchX}
          title={query.trim() ? t.search.notFound(query.trim()) : t.search.emptyCategory}
        />
      )}
    </div>
  );
}
