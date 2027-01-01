import { ChevronRight } from "lucide-react";
import Link from "@/components/ui/Link";
import type { ReactNode } from "react";
import { ProductCard } from "@/components/product/ProductCard";
import type { Messages } from "@/i18n/bn";
import { i18nFor } from "@/i18n/site";
import type { ProductSummary } from "@/types/catalog";
import { toBnDigits } from "@/utils/format";

interface StaticResultsProps {
  t: Messages;
  prefix: string;
  title: string;
  trail?: { name: string; href: string }[];
  heading?: string;
  summaries: ProductSummary[];
  extra?: ReactNode;
}

// ফিল্টার ব্রাউজারে চালু হওয়ার আগের স্ট্যাটিক HTML: শিরোনাম আর প্রথম পাতার পণ্য, যাতে খোঁজার ইঞ্জিন লিস্টটা দেখে
export function StaticResults({ t, prefix, title, trail = [], heading, summaries, extra }: StaticResultsProps) {
  const count = String(summaries.length);
  const i18n = i18nFor(prefix ? "en" : "bn");
  return (
    <div className="flex flex-col gap-4">
      <nav aria-label="breadcrumb" className="flex items-center gap-1 text-sm text-dim">
        <Link href={`${prefix}/`} className="hover:text-brand-text">
          {t.nav.home}
        </Link>
        {trail.map((c) => (
          <span key={c.href} className="flex items-center gap-1">
            <ChevronRight size={14} aria-hidden="true" />
            <Link href={c.href} className="hover:text-brand-text">
              {c.name}
            </Link>
          </span>
        ))}
        <ChevronRight size={14} aria-hidden="true" />
        <span className="text-ink">{title}</span>
      </nav>
      {extra}
      <div className="flex flex-col gap-0.5 border-b border-line pb-4">
        <h1 className="truncate text-xl font-bold tracking-tight text-ink sm:text-2xl">{heading ?? title}</h1>
        <span className="shrink-0 text-sm text-dim tabular-nums">{t.search.count(prefix ? count : toBnDigits(count))}</span>
      </div>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
        {summaries.slice(0, 30).map((summary) => (
          <ProductCard key={summary.product.id} summary={summary} i18n={i18n} />
        ))}
      </div>
    </div>
  );
}
