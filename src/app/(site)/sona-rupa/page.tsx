import type { Metadata } from "next";
import { pageMeta } from "@/lib/page-meta";
import { RateListView } from "./RateListView";

export const generateMetadata = (): Promise<Metadata> =>
  pageMeta({
    lang: "bn",
    path: "/sona-rupa/",
    title: "আজকের সোনার দাম ও রূপার দাম — বাজুস ঘোষিত রেট",
    description: "বাংলাদেশ জুয়েলার্স সমিতি (বাজুস)-এর ঘোষিত আজকের সোনার দাম — ২২, ২১.৫, ২১ ও ১৮ ক্যারেট এবং রূপার প্রতি ভরি ও গ্রাম রেট, গত ৭ দিনের গ্রাফ আর আন্তর্জাতিক বাজারের তুলনাসহ।",
  });

export default function Page() {
  return <RateListView />;
}
