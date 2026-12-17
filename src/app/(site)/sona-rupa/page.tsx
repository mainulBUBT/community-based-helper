import type { Metadata } from "next";
import { Suspense } from "react";
import { SITE_URL } from "@/config/site";
import { JsonLd } from "@/components/ui/JsonLd";
import { pageMeta } from "@/lib/page-meta";
import { formatTaka } from "@/utils/format";
import { RATES, UPDATED_LABEL } from "./rates";
import { RatesView } from "./RatesView";
import { RateListView } from "./RateListView";

export const generateMetadata = (): Promise<Metadata> => {
  const top = RATES[0];
  return pageMeta({
    lang: "bn",
    path: "/sona-rupa/",
    // পাতাটা শুধু বাংলায় — /en/ যুমজ নেই
    twin: false,
    title: "আজকের সোনার দাম ও রূপার দাম — বাজুস ঘোষিত রেট",
    shortTitle: ["সোনার আজকের দাম", "সোনা-রূপা রেট"],
    description: `বাংলাদেশ জুয়েলার্স সমিতি (বাজুস)-এর ঘোষিত আজকের সোনার দাম — ${UPDATED_LABEL} ঘোষণা; ২২ ক্যারেট সোনা প্রতি ভরি ${formatTaka(top.vori, "bn")} (গ্রামে ${formatTaka(top.gram, "bn")})। সব ক্যারেটের সোনা ও রূপার রেট, রেটের গ্রাফ আর আন্তর্জাতিক বাজারের তুলনাসহ।`,
  });
};

// ?type= কোয়েরি-প্যারামে ধরন বদলায় (স্ট্যাটিক সাইটে ব্রাউজারেই পড়ে) — prerender-এ useSearchParams
// রাখতে Suspense লাগে; fallback-ই তালিকা, তাই বাংলা-না-থাকা HTML যায় না
export default function Page() {
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ItemList",
          name: `আজকের সোনা-রূপার দাম — বাজুস ঘোষিত (${UPDATED_LABEL})`,
          itemListElement: RATES.map((rate, i) => ({
            "@type": "ListItem",
            position: i + 1,
            name: rate.name,
            url: `${SITE_URL}/sona-rupa/?type=${rate.id}`,
          })),
        }}
      />
      <Suspense fallback={<RateListView />}>
        <RatesView />
      </Suspense>
    </>
  );
}
