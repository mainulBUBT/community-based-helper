import { ProductCard } from "@/components/product/ProductCard";
import { SectionHeader } from "@/components/ui/SectionHeader";
import type { SiteI18n } from "@/i18n/site";
import type { HomeRowData } from "@/types/home";
import { categoryPath } from "@/utils/url";
import { Shelf } from "./Shelf";

export function CategoryRows({ rows, i18n }: { rows: HomeRowData[]; i18n: SiteI18n }) {
  const { t, num, lang, prefix } = i18n;
  return (
    <>
      {rows.map((row) => (
        <Shelf key={row.slug} className="content-auto">
          <SectionHeader
            title={lang === "en" ? row.nameEn : row.name}
            href={categoryPath(prefix, row.slug)}
            linkLabel={t.home.seeAllIn(num(row.total))}
          />
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {row.items.map((summary) => (
              <ProductCard key={summary.product.slug} summary={summary} i18n={i18n} />
            ))}
          </div>
        </Shelf>
      ))}
    </>
  );
}
