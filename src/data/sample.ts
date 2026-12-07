import { DEFAULT_CATEGORIES, DEFAULT_SETTINGS } from "@/config/site";
import type { SearchHit, StoreHit } from "@/services/admin/track";
import type { AuditEntry, DayStat, Job, JobRun, ManagerStatus, PageStat, ReviewItem, SiteSettings } from "@/types/admin";
import type { CategoryInfo, Promo } from "@/types/catalog";

export const sampleCategories: CategoryInfo[] = DEFAULT_CATEGORIES.map((c) => ({ ...c }));

export const samplePromos: Promo[] = [];

export const loadSampleCatalog = () => import("./sample-catalog");

export const sampleReview: ReviewItem[] = [];

const job = (id: string, name: string, schedule: string): Job => ({
  id, name, runner: "GitHub Actions", schedule, enabled: true, runRequestedAt: null, lastRunAt: null, lastStatus: null, lastMessage: null,
});

export const sampleJobs: Job[] = [
  job("prices", "দাম আনা", "প্রতি ৬ ঘণ্টায়"),
  job("discover", "নতুন পণ্য খোঁজা আর মেলানো", "নতুন পণ্য যোগ হলেই, আর প্রতি রাতে"),
  job("promos", "অফার পড়া", "দিনে একবার"),
  job("rebuild", "সাইট নতুন করে বানানো (SEO)", "প্রতি রাতে"),
];

export const sampleRuns: JobRun[] = [];

export const sampleManagerReply = "ডেমোতে আসল ম্যানেজার নেই। লাইভে এখানে উত্তর আসবে।";

const today = (hour: number) => new Date(new Date().setHours(hour, 0, 0, 0)).toISOString();

export const sampleManager: ManagerStatus = {
  model: "gpt-4.1-mini",
  models: 2,
  telegram: "ok",
  nextReport: new Date(Date.now() + 86_400_000).toISOString(),
  history: [
    { id: 1, role: "schedule", text: "সকালের রিপোর্ট", steps: [], at: today(9) },
    {
      id: 2,
      role: "manager",
      text: "সুপ্রভাত! ⚠️ দাম আনার কাজ কাল রাতে ব্যর্থ হয়েছে (Star Tech timeout)। 📝 যাচাই বাকি ৮টা। 🔎 ভিজিটর সবচেয়ে বেশি খুঁজেছে \"redmi note 15\"।",
      steps: [
        { call: "jobs_status()", result: "৪টা কাজ · ১টা ব্যর্থ", tone: "bad" },
        { call: "review_queue()", result: "৮টা যাচাই বাকি", tone: "wait" },
        { call: "visitor_searches(1)", result: "২৩টা আলাদা খোঁজ", tone: "ok" },
      ],
      at: today(9),
    },
  ],
};

export const sampleAudit: AuditEntry[] = [];

export const sampleDayStats: DayStat[] = Array.from({ length: 14 }, (_, i) => ({
  day: new Date(Date.now() - (13 - i) * 86400000).toISOString().slice(0, 10),
  visitors: 0,
  views: 0,
}));

export const samplePageStats: PageStat[] = [];

const minutesAgo = (minutes: number) => new Date(Date.now() - minutes * 60_000).toISOString();

// ট্র্যাকিং পেজের নমুনা: সার্চের শব্দ (একই শব্দ একাধিকবার) আর দোকানে ক্লিক
const searches: [string, string, number][] = [
  ["redmi note 15", "6f3a91c2-…", 12],
  ["iPhone 17", "9c8e2d41-…", 24],
  ["redmi note 15", "6f3a91c2-…", 38],
  ["smart watch under 3000", "0b7d54ae-…", 51],
  ["iphone 17", "9c8e2d41-…", 63],
  ["samsung galaxy s25 fe", "ad3f6c07-…", 90],
  ["redmi note 15", "0b7d54ae-…", 140],
  ["শাওমি পাওয়ার ব্যাংক", "e5a1b8f3-…", 210],
  ["  Redmi Note 15 ", "ad3f6c07-…", 300],
  ["samsung galaxy s25 fe", "e5a1b8f3-…", 430],
];

export const sampleSearches: SearchHit[] = searches.map(([query, visitor, minutes]) => ({ query, visitor, at: minutesAgo(minutes) }));

const clicks: [string, string, number][] = [
  ["startech.com.bd", "6f3a91c2-…", 9],
  ["startech.com.bd", "9c8e2d41-…", 31],
  ["gadgetandgear.com", "0b7d54ae-…", 46],
  ["startech.com.bd", "0b7d54ae-…", 72],
  ["sumashtech.com", "ad3f6c07-…", 95],
  ["gadgetandgear.com", "6f3a91c2-…", 150],
  ["applegadgetsbd.com", "e5a1b8f3-…", 240],
  ["sumashtech.com", "e5a1b8f3-…", 390],
];

export const sampleStoreClicks: StoreHit[] = clicks.map(([id, visitor, minutes]) => ({ path: `/seller/${id}/`, visitor, at: minutesAgo(minutes) }));

export const sampleSettings: SiteSettings = { ...DEFAULT_SETTINGS };
