import type { Metadata } from "next";
import { pageMeta } from "@/lib/page-meta";
import { RATES, rateById } from "../rates";
import { TypeView } from "./TypeView";

export const dynamicParams = false;

export const generateStaticParams = () => RATES.map((rate) => ({ type: rate.id }));

export async function generateMetadata({ params }: { params: Promise<{ type: string }> }): Promise<Metadata> {
  const rate = rateById((await params).type);
  return pageMeta({
    lang: "bn",
    path: `/sona-rupa/${rate.id}/`,
    title: `${rate.name} — আজকের দাম (বাজুস ঘোষিত)`,
    description: `বাজুস ঘোষিত ${rate.name}-এর আজকের দাম প্রতি ভরি, গ্রাম, আনা ও রতিতে — গত ৭ দিনের গ্রাফ, পুরনো গহনা বিক্রির দাম আর আন্তর্জাতিক বাজারের তুলনাসহ।`,
  });
}

export default async function Page({ params }: { params: Promise<{ type: string }> }) {
  return <TypeView id={(await params).type} />;
}
