# ২০ Warranty আর Delivery — প্রতি-অফারের ঘোষণা

**অবস্থা:** 🟡 কোড আর migration তৈরি (২০–২১ ডিসেম্বর ২০২৬) · ⬜ `npm run db:push` আর লাইভে নেওয়া বাকি

Vertech-এর data correction request থেকে শুরু: তাদের seller profile-এ blanket warranty/return দেখানো হচ্ছিল, অথচ warranty দোকান+পণ্যের জোড়ার (offer) বৈশিষ্ট্য। প্রমাণ: একই Kemei KM-234 Startech-এ "01 Month Warranty", Vertech-এ "No warranty"। Delivery উল্টো — দোকানে একটাই নীতি, শুধু পণ্যের শ্রেণি বদলালে চার্জ বদলায় (Vertech: accessories ৳৬০/১৩০, device ৳২২০, পিকআপ ফ্রি)। ২১ ডিসেম্বর থেকে প্রতি-অফারে পাতা থেকে যাচাই করা delivery আর warranty-ও বসে (offer-level override), তাই ক্যামেরা/মোবাইল/দামি পণ্যভেদে আলাদা চার্জও ধরা পড়ে।

## নিয়ম এক নজরে

| তথ্য | কোথায় থাকে | কেন |
|---|---|---|
| দোকানের Delivery নীতি (শ্রেণি tier, পিকআপ, policy link, অগ্রিম নোট) | `sellers.delivery` (jsonb) | দোকানের সাধারণ নীতি |
| পণ্যে যাচাই করা Delivery চার্জ | `offers.delivery_dhaka / delivery_outside / delivery_source / delivery_checked_at` | দোকান+পণ্যের জোড়ায় চার্জ বদলায় (ক্যামেরা ≠ মোবাইল, ভারী/দামি পণ্য) |
| দোকানের rule-এ কোন শ্রেণি খাপ খায় | `categories.delivery_class` (`device`/`accessory`) | rule না মিললে পণ্যের ক্যাটাগরি × দোকানের rule |
| Warranty ধরন, মেয়াদ, রিপ্লেসমেন্ট, মূল লেখা | `offers.warranty_kind / warranty_months / replacement_days / warranty_note` + `warranty_source / warranty_checked_at` | একই পণ্য দোকানভেদে ভিন্ন warranty; পাতা থেকে যাচাইয়ের সময় |

## sellers.delivery-র কাঠামো (convention)

সব key optional; যা জানা নেই তার key-ই লেখা হয় না — তখন UI ওই সারি লুকায়। পুরনো `dhaka/outside/cod/minDays/maxDays/returnDays` অক্ষত।

```jsonc
{
  "dhaka": 220, "outside": 220, "cod": true, "minDays": 2, "maxDays": 3,
  "dhakaDays": { "min": 1, "max": 2 },      // ঢাকা/বাইরে আলাদা দিন (না থাকলে minDays/maxDays)
  "outsideDays": { "min": 3, "max": 5 },
  "pickup": 0,                    // ৳ চার্জ (০ = ফ্রি) | false = পিকআপ নেই | key নেই = জানা নেই
  "rules": [                      // শ্রেণি-রেটের তালিকা; শেষ মেলা rule জেতে
    { "if": { "deliveryClass": "device" },    "label": "ডিভাইস পণ্য",   "dhaka": 220, "outside": 220 },
    { "if": { "deliveryClass": "accessory" }, "label": "এক্সেসরি পণ্য", "dhaka": 60,  "outside": 130 }
  ],
  "links": [                      // dynamic নীতি-লিংক/নোট; url হলে লিংক, text হলে নোট
    { "type": "return-policy",   "label": "Return & Refund", "url": "…/policies" },
    { "type": "warranty-policy", "label": "Warranty Policy", "url": "…/policies" },
    { "type": "payment",         "label": "অগ্রিম", "text": "iPad/MacBook/laptop-এ ১০% অগ্রিম" },
    { "type": "shipping-notice", "label": "ভারী পণ্য", "text": "Charge কনফার্মেশনে জানানো হবে" }
  ]
}
```

নিয়ম (QA-যাচাইকৃত, ২০ ডিসেম্বর): `"pickup": "paid"` শব্দ নেই — paid হলে চার্জের সংখ্যা; weight-based চার্জ (Startech "আকার-ওজন অনুযায়ী") কাঠামোয় ধরা হয় না, `shipping-notice` দিয়েই চলে; অচেনা `if`/`type` উপেক্ষা হয়, কিছু ভাঙে না। `rules[].label`, `dhakaDays`, `outsideDays` ২১ ডিসেম্বর যোগ।

## প্রতি-অফারে যাচাই করা delivery (২১ ডিসেম্বর)

- **worker:** পণ্যের পাতা পড়ার সময় JSON-LD `shippingDetails` বা AI থেকে পাওয়া চার্জটা [`saveOfferDelivery`](workers/services/offers.ts)-এ ওই দোকান-পণ্যের **offer-এ** বসে (`delivery_source = page|ai`, `delivery_checked_at`); দোকানের `sellers.delivery` আর বদলায় না (policy job-ই দোকান-নীতি লেখে)। admin-এর হাতে বসানো (`admin`) আর `page`-কে `ai` ছোঁয় না।
- **দেখানোর ক্রম:** [`offerDeliveryCharges`](src/utils/delivery.ts) — অফারে যাচাই করা `delivery_dhaka/outside` → দোকানের শ্রেণি `rule` → দোকানের base। কিছুই না জানা থাকলে লুকায়/সতর্কতা।
- **Warranty:** [`pageWarranty`](workers/lib/price.ts) পণ্যের পাতার লেখা থেকে দাবি করা warranty (kind, একক মেয়াদ, রিপ্লেসমেন্ট দিন, মূল লেখা) বের করে [`saveOfferWarranty`](workers/services/offers.ts)-এ বসায়; আগের ঘোষিত (migration/admin) তথ্য অক্ষত। একাধিক মেয়াদ (যেমন "1 Year Parts + 2 Years Service") থাকলে অংক বসে না, শুধু মূল লেখা — ভুল অনুমান এড়াতে।
- **সীমা:** পাতায় চার্জ/ওয়ারেন্টি না থাকলে অনুমান নয়, খালি থাকে; ওজন-ভিত্তিক চার্জ পাতার লেখা থেকে সংখ্যা হয় না।

## Warranty fallback

`warranty_kind` `unknown` (বা না থাকলে) হলে আগের মতো condition থেকে লেবেল (`official`→"ব্র্যান্ড ওয়ারেন্টি", no-warranty ক্যাটাগরিতে "আসল") — কোনো পাতা নতুন ডেটা ছাড়াই আজকের মতো দেখায়।

## UI কোথায় কী

- **পণ্য-পাতার কেনার বক্সের নিচে ≤ ৩টা চিপ** (ProductView): `ডেলিভারি ৳X` / `৳min–max দোকানভেদে`, `ওয়ারেন্টি …` / `ওয়ারেন্টি দোকানভেদে`, `কিছু দোকানে অগ্রিম লাগে` (payment লিংক থাকলে)। কিছু না থাকলে চিপ সম্পূর্ণ লুকায় — খালি `—` নয়।
- **Offers টেবিলের row-এ**: warranty badge (kind + মেয়াদ + রিপ্লেসমেন্ট, নিজস্ব টোন), `warranty_note` ShieldCheck লাইনে, আর delivery — অফারে যাচাই করা চার্জ → শ্রেণি rule → base (`offerDeliveryCharges`)।
- **দোকানের পাতায়** (SellerDeliveryInfo, ২১ ডিসেম্বর রিডিজাইন): একটাই রেট-তালিকা — প্রতিটা শ্রেণি আলাদা সারি (লেবেলসহ), ঢাকা/বাইরে চার্জ+দিন এক লাইনে; চার্জ **ও দিন দুটোই** সমান হলেই "সারা দেশে" এক লাইনে merge, নইলে দুই লাইন। base আলাদা দেখায় শুধু শ্রেণি rule সব শ্রেণি না ঢাকলে ("অন্যান্য পণ্য")। নিচে একবার মেটা (COD, পিকআপ, ফেরত), তারপর গোল্ড নোট আর নীতি-লিংক পিল।

## Migration

- `supabase/migrations/20261220090000_warranty-delivery.sql` — enum + ৪ কলাম, `categories.delivery_class` (device তালিকা স্পষ্ট, বাকি সব accessory), Vertech-এর আসল delivery JSON, HP 255R ফিক্স (CT9L8AT → ৳77,500 out of stock; AD1U9ET নতুন variant+offer ৳79,999 in stock), Vertech-এর ৩ অফারে ঘোষিত warranty। সব হিসাব দোকানের পাতা থেকে, যাচাই ২০ ডিসেম্বর।
- `supabase/migrations/20261221090000_offer-delivery.sql` — `offers.delivery_dhaka / delivery_outside / delivery_source / delivery_checked_at` আর `warranty_source / warranty_checked_at`। `npm run db:push` করে deploy করতে হবে; না চালালে worker-এর নতুন কলাম লেখা ব্যর্থ হবে (তাই push আগে, deploy পরে)।

## কাজের তালিকা

- [x] গবেষণা: Vertech পণ্য-পাতা + policies, Startech online-delivery — ফিল্ড প্রতি বাস্তব প্রমাণসহ
- [x] Migration: enum, offers ৪ কলাম, categories.delivery_class, Vertech ডেটা, HP ফিক্স
- [x] টাইপ + mapper + `deliveryChargesFor`/`warrantyLabel`/`warrantyTone`
- [x] i18n (bn/en): warrantyKinds, মেয়াদ, চিপ, পিকআপ, শ্রেণি-লেবেল
- [x] SellerDeliveryInfo: rules/pickup/links
- [x] OffersTable: tier-aware delivery + warranty badge + note
- [x] ProductView: কেনার বক্সের নিচে চিপ
- [x] **২১ ডিসেম্বর:** প্রতি-অফারের verified delivery (`offers.delivery_*`) + seller panel রিডিজাইন (এক লিস্ট, merge শুধু চার্জ+দিন সমান হলে, labels, per-region days); worker prices/discover পাতা থেকে চার্জ ও warranty পার্স করে offer-এ লেখে; admin/page source নিয়ম
- [ ] `npm run db:push` (migration `20261221090000_offer-delivery.sql`) → edit push → rebuild; লাইভে যাচাই
- [x] `docs/schema-diagram.html` আপডেট (নতুন কলামসহ)
- [x] **লাইভে নেওয়া (২০ ডিসেম্বর)**: `npm run db:push` → git push → rebuild deploy — লাইভ যাচাই করা। শিক্ষা: প্রোডাকশনে `sellers.id` uuid ("vertech.com.bd" সাইটের alias শুধু), migration-এ website দিয়ে খুঁজতে হয়; লাইভে দোকানের URL-ও uuid (`/seller/<uuid>/`, sitemap দেখে) — `catalog.generated.ts`-এর slug id শুধু dev-pipeline-এর।
- [x] লাইভ যাচাই (dordam.app): HP 255R 16GB-তে Vertech row — "সার্ভিস ১ বছর" সবুজ badge, CT9L8AT ৳৭৭,৫০০ স্টকে নেই, "সারা দেশে ডেলিভারি +৳২২০" (laptop=device tier ✓), "ক্যাশ অন ডেলিভারি", warranty note; Vertech দোকানের পাতায় পিকআপ ফ্রি, এক্সেসরি ৳৬০/১৩০ rule, Return & Refund + অগ্রিম লিংক
- [ ] **AD1U9ET পিকারে দৃশ্যমান করা**: v2 (CT9L8AT) আর v3 (AD1U9ET)-এর RAM/স্টোরেজ/CPU attribute একই — ভ্যারিয়েন্ট পিকার একটাই দেখায়, তাই AD1U9ET-এর ৳৭৯,৯৯৯ অফার (আর Dazzle-এর ৳৮৬,৯৯৯ — discover নিজেই v3-তে বসিয়েছে) টেবিলে আসে না। সমাধানের রাস্তা: পিকারে একই-attribute ভ্যারিয়েন্টের অফার union করা, বা পিকারে label-ভিত্তিক আলাদা এন্ট্রি
- [ ] পরের দোকানের warranty সংগ্রহ: scrape/agent-এ দোকানের পণ্য-পাতার warranty-লাইন পার্স করে `warranty_*` ভরানো; প্রথম পাইলট Vertech (চলেছে)
- [ ] P2 (স্থগিত): "সম্ভাব্য মোট" (দাম+ডেলিভারি) sort, structured advance ফিল্ড
