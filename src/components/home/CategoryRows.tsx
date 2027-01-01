import { ChevronRight } from "lucide-react";
import Link from "@/components/ui/Link";
import { ProductCard } from "@/components/product/ProductCard";
import type { SiteI18n } from "@/i18n/site";
import type { HomeRowData } from "@/types/home";
import { categoryPath } from "@/utils/url";

export function CategoryRows({ rows, i18n }: { rows: HomeRowData[]; i18n: SiteI18n }) {
  const { t, num, lang, prefix } = i18n;
  return (
    <>
      {rows.map((row) => (
        <section key={row.slug} className="content-auto flex flex-col gap-3.5 rounded-md bg-surface p-3.5 shadow-sm ring-1 ring-line-soft sm:p-4 md:p-5">
          <div className="flex items-center justify-between gap-3 border-b border-line-soft/70 pb-2.5">
            <h2
              className={`min-w-0 truncate leading-snug font-bold text-ink ${
                lang === "en"
                  ? "text-[15.5px] tracking-[0.04em] uppercase sm:text-[17px] md:text-[19px]"
                  : "text-[17px] sm:text-[19px] md:text-[22px]"
              }`}
            >
              {lang === "en" ? row.nameEn : row.name}
            </h2>
            <Link
              href={categoryPath(prefix, row.slug)}
              className="inline-flex h-8 shrink-0 items-center gap-0.5 rounded-md border-[1.5px] border-brand/65 bg-brand-soft/75 px-2.5 text-[12px] font-semibold whitespace-nowrap text-brand-text shadow-soft transition-colors hover:border-brand hover:bg-brand-soft sm:h-9 sm:gap-1 sm:px-3.5 sm:text-[13px]"
            >
              <span>{t.home.seeAllIn(num(row.total))}</span>
              <ChevronRight size={14} className="sm:size-[15px]" aria-hidden="true" />
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
            {row.items.map((summary) => (
              <ProductCard key={summary.product.slug} summary={summary} i18n={i18n} />
            ))}
          </div>
        </section>
      ))}
    </>
  );
}
