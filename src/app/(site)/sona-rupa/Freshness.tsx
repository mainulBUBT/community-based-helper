"use client";

import { useState, useSyncExternalStore } from "react";
import { toBnDigits } from "@/utils/format";
import { CHECKED_AT } from "./rates";

const subscribeNever = () => () => {};

// ঢাকা-সময়ে দিন-ঘণ্টা-মিনিট; en-CA দেয় YYYY-MM-DD আর ২৪-ঘণ্টার সংখ্যা, বাংলা রেন্ডার নিজে করি
const dhakaStamp = (date: Date) => {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dhaka", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hour12: false }).formatToParts(date);
  const get = (type: string) => parts.find((part) => part.type === type)?.value ?? "";
  return { day: `${get("year")}-${get("month")}-${get("day")}`, hour: Number(get("hour")), minute: get("minute") };
};

const DAY_PARTS: [number, string][] = [[4, "ভোর"], [6, "সকাল"], [12, "দুপুর"], [16, "বিকেল"], [18, "সন্ধ্যা"], [20, "রাত"]];
const dayPart = (hour: number) => [...DAY_PARTS].reverse().find(([from]) => hour >= from)?.[1] ?? "রাত";

// শেষ যাচাই কবে-কখন — তাজা হলে সবুজ নড়া বিন্দু। স্ট্যাটিক HTML-এ শুধু তারিখ (সার্ভার-ক্লায়েন্ট এক,
// hydration mismatch নেই), ব্রাউজারে পৌঁছে দিনভেদ আর সময় বসে
export function FreshnessChip({ compact = false }: { compact?: boolean }) {
  const mounted = useSyncExternalStore(subscribeNever, () => true, () => false);
  // রেন্ডারে Date.now() নিষিদ্ধ (react-hooks/purity) — তাই আজ-গতকাল state-এর initializer-এ একবারই হিসাব
  const [now] = useState(() => dhakaStamp(new Date()));
  const [yesterday] = useState(() => dhakaStamp(new Date(Date.now() - 86400000)));
  const at = new Date(CHECKED_AT);
  const bnDay = new Intl.DateTimeFormat("bn-BD", { day: "numeric", month: "long", timeZone: "Asia/Dhaka" }).format(at);
  let text = `${bnDay} যাচাই করা`;
  let fresh = false;
  if (mounted) {
    const stamp = dhakaStamp(at);
    const clock = `${toBnDigits(stamp.hour % 12 || 12)}:${toBnDigits(stamp.minute)}`;
    const part = dayPart(stamp.hour);
    if (stamp.day === now.day) {
      fresh = true;
      text = compact ? `আজ ${part} ${clock} যাচাই` : `আজ ${part} ${clock}-এ যাচাই করা`;
    } else {
      const when = stamp.day === yesterday.day ? "গতকাল" : bnDay;
      text = compact ? `${when} যাচাই` : `${when} ${part} ${clock}-এ যাচাই করা`;
    }
  }
  return (
    <span title={`শেষ যাচাই: ${CHECKED_AT}`} className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap ${fresh ? "bg-ok-soft text-ok" : "bg-surface-2 text-dim"}`}>
      <span aria-hidden="true" className={`size-1.5 rounded-full ${fresh ? "animate-pulse bg-ok" : "bg-faint"}`} />
      {text}
    </span>
  );
}
