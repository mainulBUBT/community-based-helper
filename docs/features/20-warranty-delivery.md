# ২০ Warranty আর Delivery — প্রতি-অফারের ঘোষণা

**অবস্থা:** ✅ কোড আর migration তৈরি (২০ ডিসেম্বর ২০২৬) · ⬜ লাইভে নেওয়া বাকি

Vertech-এর data correction request থেকে শুরু: তাদের seller profile-এ blanket warranty/return দেখানো হচ্ছিল, অথচ warranty দোকান+পণ্যের জোড়ার (offer) বৈশিষ্ট্য। প্রমাণ: একই Kemei KM-234 Startech-এ "01 Month Warranty", Vertech-এ "No warranty"। Delivery উল্টো — দোকানে একটাই নীতি, শুধু পণ্যের শ্রেণি বদলালে চার্জ বদলায় (Vertech: accessories ৳৬০/১৩০, device ৳২২০, পিকআপ ফ্রি)।

## নিয়ম এক নজরে

| তথ্য | কোথায় থাকে | কেন |
|---|---|---|
| Delivery চার্জ (tier সহ), পিকআপ, policy link, অগ্রিম নোট | `sellers.delivery` (jsonb) | দোকানে একটাই নীতি, পণ্যে পুনরাবৃত্তি নেই |
| কোন rule পণ্যে খাপ খায় | `categories.delivery_class` (`device`/`accessory`) | পণ্যের ক্যাটাগরি × দোকানের rule |
| Warranty ধরন, মেয়াদ, রিপ্লেসমেন্ট, মূল লেখা | `offers.warranty_kind / warranty_months / replacement_days / warranty_note` | একই পণ্য দোকানভেদে ভিন্ন warranty |

## sellers.delivery-র কাঠামো (convention)

সব key optional; যা জানা নেই তার key-ই লেখা হয় না — তখন UI ওই সারি লুকায়। পুরনো `dhaka/outside/cod/minDays/maxDays/returnDays` অক্ষত।

```jsonc
{
  "dhaka": 220, "outside": 220, "cod": true, "minDays": 2, "maxDays": 3,
  "pickup": 0,                    // ৳ চার্জ (০ = ফ্রি) | false = পিকআপ নেই | key নেই = জানা নেই
  "rules": [                      // base থেকে আলাদা শ্রেণি-চার্জ; শেষ মেলা rule জেতে
    { "if": { "deliveryClass": "device" },    "dhaka": 220, "outside": 220 },
    { "if": { "deliveryClass": "accessory" }, "dhaka": 60,  "outside": 130 }
  ],
  "links": [                      // dynamic নীতি-লিংক/নোট; url হলে লিংক, text হলে নোট
    { "type": "return-policy",   "label": "Return & Refund", "url": "…/policies" },
    { "type": "warranty-policy", "label": "Warranty Policy", "url": "…/policies" },
    { "type": "payment",         "label": "অগ্রিম", "text": "iPad/MacBook/laptop-এ ১০% অগ্রিম" },
    { "type": "shipping-notice", "label": "ভারী পণ্য", "text": "Charge কনফার্মেশনে জানানো হবে" }
  ]
}
```

নিয়ম (QA-যাচাইকৃত, ২০ ডিসেম্বর): `"pickup": "paid"` শব্দ নেই — paid হলে চার্জের সংখ্যা; weight-based চার্জ (Startech "আকার-ওজন অনুযায়ী") কাঠামোয় ধরা হয় না, `shipping-notice` দিয়েই চলে; অচেনা `if`/`type` উপেক্ষা হয়, কিছু ভাঙে না।

## Warranty fallback

`warranty_kind` `unknown` (বা না থাকলে) হলে আগের মতো condition থেকে লেবেল (`official`→"ব্র্যান্ড ওয়ারেন্টি", no-warranty ক্যাটাগরিতে "আসল") — কোনো পাতা নতুন ডেটা ছাড়াই আজকের মতো দেখায়।

## UI কোথায় কী

- **পণ্য-পাতার কেনার বক্সের নিচে ≤ ৩টা চিপ** (ProductView): `ডেলিভারি ৳X` / `৳min–max দোকানভেদে`, `ওয়ারেন্টি …` / `ওয়ারেন্টি দোকানভেদে`, `কিছু দোকানে অগ্রিম লাগে` (payment লিংক থাকলে)। কিছু না থাকলে চিপ সম্পূর্ণ লুকায় — খালি `—` নয়।
- **Offers টেবিলের row-এ**: warranty badge (kind + মেয়াদ + রিপ্লেসমেন্ট, নিজস্ব টোন), `warranty_note` ShieldCheck লাইনে, আর delivery এখন tier-aware — এই পণ্যের শ্রেণি ধরে দোকানের rule থেকে সংখ্যা (`deliveryChargesFor`)।
- **দোকানের পাতায়** (SellerDeliveryInfo): base থেকে আলাদা শ্রেণি-চার্জ, পিকআপ, আর links[] (url→লিংক, text→নোট)।

## Migration

`supabase/migrations/20261220090000_warranty-delivery.sql` — enum + ৪ কলাম, `categories.delivery_class` (device তালিকা স্পষ্ট, বাকি সব accessory), Vertech-এর আসল delivery JSON, HP 255R ফিক্স (CT9L8AT → ৳77,500 out of stock; AD1U9ET নতুন variant+offer ৳79,999 in stock), Vertech-এর ৩ অফারে ঘোষিত warranty। সব হিসাব দোকানের পাতা থেকে, যাচাই ২০ ডিসেম্বর।

## কাজের তালিকা

- [x] গবেষণা: Vertech পণ্য-পাতা + policies, Startech online-delivery — ফিল্ড প্রতি বাস্তব প্রমাণসহ
- [x] Migration: enum, offers ৪ কলাম, categories.delivery_class, Vertech ডেটা, HP ফিক্স
- [x] টাইপ + mapper + `deliveryChargesFor`/`warrantyLabel`/`warrantyTone`
- [x] i18n (bn/en): warrantyKinds, মেয়াদ, চিপ, পিকআপ, শ্রেণি-লেবেল
- [x] SellerDeliveryInfo: rules/pickup/links
- [x] OffersTable: tier-aware delivery + warranty badge + note
- [x] ProductView: কেনার বক্সের নিচে চিপ
- [x] `docs/schema-diagram.html` আপডেট (নতুন কলামসহ)
- [x] **লাইভে নেওয়া (২০ ডিসেম্বর)**: `npm run db:push` → git push → rebuild deploy — লাইভ যাচাই করা। শিক্ষা: প্রোডাকশনে `sellers.id` uuid ("vertech.com.bd" সাইটের alias শুধু), migration-এ website দিয়ে খুঁজতে হয়; লাইভে দোকানের URL-ও uuid (`/seller/<uuid>/`, sitemap দেখে) — `catalog.generated.ts`-এর slug id শুধু dev-pipeline-এর।
- [x] লাইভ যাচাই (dordam.app): HP 255R 16GB-তে Vertech row — "সার্ভিস ১ বছর" সবুজ badge, CT9L8AT ৳৭৭,৫০০ স্টকে নেই, "সারা দেশে ডেলিভারি +৳২২০" (laptop=device tier ✓), "ক্যাশ অন ডেলিভারি", warranty note; Vertech দোকানের পাতায় পিকআপ ফ্রি, এক্সেসরি ৳৬০/১৩০ rule, Return & Refund + অগ্রিম লিংক
- [ ] **AD1U9ET পিকারে দৃশ্যমান করা**: v2 (CT9L8AT) আর v3 (AD1U9ET)-এর RAM/স্টোরেজ/CPU attribute একই — ভ্যারিয়েন্ট পিকার একটাই দেখায়, তাই AD1U9ET-এর ৳৭৯,৯৯৯ অফার (আর Dazzle-এর ৳৮৬,৯৯৯ — discover নিজেই v3-তে বসিয়েছে) টেবিলে আসে না। সমাধানের রাস্তা: পিকারে একই-attribute ভ্যারিয়েন্টের অফার union করা, বা পিকারে label-ভিত্তিক আলাদা এন্ট্রি
- [ ] পরের দোকানের warranty সংগ্রহ: scrape/agent-এ দোকানের পণ্য-পাতার warranty-লাইন পার্স করে `warranty_*` ভরানো; প্রথম পাইলট Vertech (চলেছে)
- [ ] P2 (স্থগিত): "সম্ভাব্য মোট" (দাম+ডেলিভারি) sort, structured advance ফিল্ড
