"use client";

import { useSearchParams } from "next/navigation";
import { RATES } from "./rates";
import { RateListView } from "./RateListView";
import { TypeView } from "./TypeView";

// এক পাতাই সব — ?type=sonar-22-karet দিলে ওই ধরনের বিস্তারিত, না দিলে পুরো তালিকা
export function RatesView() {
  const type = useSearchParams().get("type");
  const rate = type ? RATES.find((r) => r.id === type) : undefined;
  return rate ? <TypeView id={rate.id} /> : <RateListView />;
}
