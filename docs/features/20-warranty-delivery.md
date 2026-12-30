# ২০ Warranty আর Delivery — প্রতি-অফারের ঘোষণা

**অবস্থা:** 🟡 কোড, migration ও ডেটা (২১ ডিসেম্বর ২০২৬) · পুরনো migration db push হয়েছে · নতুন KM-234 ফিক্স migration `20261221180000` ও কোড push বাকি · ⬜ commit/push হলে `rebuild` দিয়ে লাইভ

Vertech-এর data correction request থেকে শুরু: তাদের seller profile-এ blanket warranty/return দেখানো হচ্ছিল, অথচ warranty দোকান+পণ্যের জোড়ার (offer) বৈশিষ্ট্য। প্রমাণ: একই Kemei KM-234 Startech-এ "01 Month Warranty", Vertech-এ "No warranty"। Delivery উল্টো — দোকানে একটাই নীতি, শুধু পণ্যের শ্রেণি বদলালে চার্জ বদলায় (Vertech: accessories ৳৬০/১৩০, device ৳২২০, পিকআপ ফ্রি)। ২১ ডিসেম্বর থেকে প্রতি-অফারে পাতা থেকে যাচাই করা delivery আর warranty-ও বসে (offer-level override), তাই ক্যামেরা/মোবাইল/দামি পণ্যভেদে আলাদা চার্জও ধরা পড়ে। ২১ ডিসেম্বর KM-234-এ ধরা পড়ে Star Tech-এর "ব্র্যান্ড ওয়ারেন্টি" আসলে যাচাই করা তথ্য ছিল না — `condition=official` আর `warranty_kind=unknown` থাকায় fallback ভুল করে ব্র্যান্ড ওয়ারেন্টি দেখাচ্ছিল।

## নিয়ম এক নজরে

| তথ্য | কোথায় থাকে | কেন |
|---|---|---|
| দোকানের Delivery নীতি (শ্রেণি tier, পিকআপ, policy link, অগ্রিম নোট) | `sellers.delivery` (jsonb) | দোকানের সাধারণ নীতি |
| পণ্যে যাচাই করা Delivery চার্জ | `offers.delivery_dhaka / delivery_outside / delivery_source / delivery_checked_at` | দোকান+পণ্যের জোড়ায় চার্জ বদলায় (ক্যামেরা ≠ মোবাইল, ভারী/দামি পণ্য) |
| দোকানের rule-এ কোন শ্রেণি খাপ খায় | `products.delivery_class` → না থাকলে `categories.delivery_class` (`device`/`accessory`) | rule না মিললে পণ্যের শ্রেণি × দোকানের rule |
| Warranty ধরন, মেয়াদ, রিপ্লেসমেন্ট, মূল লেখা | `offers.warranty_kind / warranty_months / replacement_days / warranty_note` + `warranty_source / warranty_checked_at` | একই পণ্য দোকানভেদে ভিন্ন warranty; পাতা থেকে যাচাইয়ের সময় |

## sellers.delivery-র কাঠামো (convention)

সব key optional; যা জানা নেই তার key-ই লেখা হয় না — তখন UI ওই সারি লুকায়। পুরনো `dhaka/outside/cod/minDays/maxDays/returnDays` অক্ষত।

```jsonc
{
  "dhaka": 220, "outside": 220, "cod": true, "minDays": 2, "maxDays": 3,
  "returnDays": 3, "returnApprovalRequired": true,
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

`returnApprovalRequired` শুধু প্রকাশিত নীতিতে approval বা eligibility conditions স্পষ্ট থাকলে ব্যবহার হবে; SellerDeliveryInfo তখন `returnDays`-কে ঘণ্টায় দেখিয়ে শর্ত/অনুমোদনের localized clarification যোগ করে। `returnDays` একা এই শর্ত বোঝায় না।

নিয়ম (QA-যাচাইকৃত, ২০ ডিসেম্বর): `"pickup": "paid"` শব্দ নেই — paid হলে চার্জের সংখ্যা; weight-based চার্জ (Startech "আকার-ওজন অনুযায়ী") কাঠামোয় ধরা হয় না, `shipping-notice` দিয়েই চলে; অচেনা `if`/`type` উপেক্ষা হয়, কিছু ভাঙে না। `rules[].label`, `dhakaDays`, `outsideDays` ২১ ডিসেম্বর যোগ।

## প্রতি-অফারে যাচাই করা delivery (২১ ডিসেম্বর)

- **worker:** পণ্যের পাতা পড়ার সময় JSON-LD `shippingDetails` বা AI থেকে পাওয়া চার্জটা [`saveOfferDelivery`](workers/services/offers.ts)-এ ওই দোকান-পণ্যের **offer-এ** বসে (`delivery_source = page|ai`, `delivery_checked_at`); দোকানের `sellers.delivery` আর বদলায় না (policy job-ই দোকান-নীতি লেখে)। admin-এর হাতে বসানো (`admin`) আর `page`-কে `ai` ছোঁয় না।
- **দেখানোর ক্রম:** [`offerDeliveryCharges`](src/utils/delivery.ts) — অফারে যাচাই করা `delivery_dhaka/outside` → দোকানের শ্রেণি `rule` → দোকানের base। কিছুই না জানা থাকলে লুকায়/সতর্কতা।
- **Warranty:** [`pageWarranty`](workers/lib/price.ts) পণ্যের পাতার মূল অংশের (`blockText`/`mainMarkup` — হেডার/নেভ/ফুটার বাদ, block অনুযায়ী লাইন ভাগ) লেখা থেকে দাবি করা warranty (kind, একক মেয়াদ, রিপ্লেসমেন্ট দিন, মূল লেখা) বের করে [`saveOfferWarranty`](workers/services/offers.ts)-এ বসায়; আগের ঘোষিত (migration/admin) তথ্য অক্ষত। একাধিক মেয়াদ (যেমন "1 Year Parts + 2 Years Service") থাকলে অংক বসে না, শুধু মূল লেখা — ভুল অনুমান এড়াতে। EMI/কিস্তির মেয়াদ (যেমন "EMI Up to 36 months") warranty-এর মেয়াদ নয়, আর `no_warranty`-তে মেয়াদ বসে না।
- **সীমা:** পাতায় চার্জ/ওয়ারেন্টি না থাকলে অনুমান নয়, খালি থাকে; ওজন-ভিত্তিক চার্জ পাতার লেখা থেকে সংখ্যা হয় না।

## Warranty fallback (২১ ডিসেম্বর বদলানো)

`warranty_kind` `unknown` (বা না থাকলে) হলে আর condition থেকে warranty অনুমান করা হয় না — badge-এ নিরপেক্ষ "ওয়ারেন্টি জেনে নিন" / "Ask about warranty" দেখায় (used/কপি বা warranty-প্রযোজ্য নয় এমন ক্যাটাগরিতে শুধু condition-এর লেবেল)। `condition`-এর লেবেল এখন "অফিসিয়াল/আনঅফিসিয়াল" ("Official/Unofficial"), "ব্র্যান্ড ওয়ারেন্টি/দোকানের ওয়ারেন্টি" নয় — তাই ফিল্টার, তুলনা আর অ্যাডমিনেও warranty সম্পর্কে অনুমান দেখায় না। `warranty_kind` জানা থাকলে আগের মতোই kind + মেয়াদ + রিপ্লেসমেন্ট দেখায়।

**কেন:** Kemei KM-234-এ Star Tech-এর offer `condition=official`, `warranty_kind=unknown` ছিল; আগের fallback `official`→"ব্র্যান্ড ওয়ারেন্টি" দেখাচ্ছিল। অথচ Star Tech-এর পাতায় লেখা "01 Month Warranty (For Warranty must claim with box and accessories)" — ব্র্যান্ড ওয়ারেন্টি নয়, বাক্স ও এক্সেসরিসহ Star Tech-এর মাধ্যমে দাবি; Kemei-র নিজের সাইটও অন্য দোকানের কেনায় সরাসরি ওয়ারেন্টি দেয় না।

## UI কোথায় কী

- **পণ্য-পাতার কেনার বক্সের নিচে ≤ ৩টা চিপ** (ProductView): `ডেলিভারি ৳X` / `৳min–max দোকানভেদে`, `ওয়ারেন্টি …` / `ওয়ারেন্টি দোকানভেদে`, `কিছু দোকানে অগ্রিম লাগে` (payment লিংক থাকলে)। কিছু না থাকলে চিপ সম্পূর্ণ লুকায় — খালি `—` নয়।
- **Offers টেবিলের row-এ**: warranty badge (kind + মেয়াদ + রিপ্লেসমেন্ট, নিজস্ব টোন), `warranty_note` ShieldCheck লাইনে, আর delivery — অফারে যাচাই করা চার্জ → শ্রেণি rule → base (`offerDeliveryCharges`)।
- **দোকানের পাতায়** (SellerDeliveryInfo, ২১ ডিসেম্বর রিডিজাইন): একটাই রেট-তালিকা — প্রতিটা শ্রেণি আলাদা সারি (লেবেলসহ), ঢাকা/বাইরে চার্জ+দিন এক লাইনে; চার্জ **ও দিন দুটোই** সমান হলেই "সারা দেশে" এক লাইনে merge, নইলে দুই লাইন। base আলাদা দেখায় শুধু শ্রেণি rule সব শ্রেণি না ঢাকলে ("অন্যান্য পণ্য")। নিচে একবার মেটা (COD, পিকআপ, ফেরত), তারপর গোল্ড নোট আর নীতি-লিংক পিল।
- **৩০ ডিসেম্বর Hello Junior:** seller delivery-তে `returnApprovalRequired` সত্য হলে localized callout-এ ফেরত/বদলের নির্দিষ্ট সময়, নীতির শর্ত ও approval দেখায়; শুধু `returnDays` থেকে এসব শর্ত অনুমান হয় না।

## শ্রেণি কীভাবে ঠিক হয় (২১ ডিসেম্বর, নির্দিষ্ট করা)

- **ক্রম:** `products.delivery_class` (মিশ্র ক্যাটাগরির একক পণ্যের override) → `categories.delivery_class` → কিছু না জানা থাকলে দোকানের base চার্জ।
- **কারণ:** speaker/wearable-এর মতো পণ্য একই ক্যাটাগরিতেও আলাদা ধরনের; Vertech-এর নীতিতে accessory আর trimmer ৳৬০/১৩০, devices ৳২২০।
- **নীতি পাঠ থেকেই প্রমাণ (২১ ডিসেম্বর):** প্রতিটি পণ্যের নীতিতে Vertech-এর নিজের base লেখা (`shippingDetails`, `shippingRate.maxValue`) — ২৮টি পণ্য পড়ে দেখা: desktop/laptop/tablet/speaker ২২০; **earbuds ১৩০, trimmer ১৩০, smartwatch ১৩০**। আগের ভুল: `watch` device ধরা ছিল, তাই Vertech-এ ৳২২০ দেখাচ্ছিল (speaker আসলে ২২০-ই নেয়, ১১টা speaker পাতাই তা বলে)।
- **JSON-LD-র একটাই rate:** ওটা `maxValue`, অর্থাৎ সর্বোচ্চ (বাইরের) চার্জ — ঢাকার কম চার্জ ওখানে থাকে না (accessory পাতায় ১৩০, অথচ ঢাকা ৬০)। তাই worker শুধু `outside` লেখে, `dhaka` নয়; UI-তে ঢাকার মান দোকানের শ্রেণি-rule থেকে আসে।
- **দিন:** JSON-LD transitTime (২–৩ দিন) — শ্রেণি-rule-এর আলাদা দিন না থাকলে দোকানের সাধারণ দিন।

- **শ্রেণি rule মিললে সেটাই পূর্ণ উত্তর:** rule-এ না লেখা মান অজানা ধরা হয়, base থেকে ধরিয়ে দেওয়া হয় না (Apple Gadgets: device-এ শুধু বাইরে ২২০ জানা; ঢাকার base ৬০ accessory-এর)। অফার-লেভেলের যাচাই করা মান ঘর ধরে merge হয়।
- **দোকান পড়া (২১ ডিসেম্বর):** Apple Gadgets নীতিতে accessory ঢাকা ৬০ / বাইরে ১৩০, device বাইরে ২২০ পর্যন্ত — তাই device rule যোগ (`20261221120000_apple-gadgets-device-rule.sql`)। Sumash Tech-এর delivery policy পাতা আছে কিন্তু চার্জটা client-side/checkout-এ লোড হয়, static HTML-এ নেই — তাই তাদের delivery খালি রাখা হলো, অনুমান নয়।
- **১০২ দোকানের সার্ভে (২১ ডিসেম্বর):** প্রতিটা দোকানের প্রথম পণ্যের পাতা → নীতির লিংক পড়ে চার্জ মেলানো। নীতি পাওয়া গেছে ৫৩টায়, ব্যবহারযোগ্য চার্জের লাইন ২৩টায়; ১১টা দোকান block (429/403/404)। ১৪টা মিলেছে (Kry ১২০/১২০, Mobile Buzz ১১০/১২০, Holy Basket ৭৫/৭৫, Klassy Missy ৬০/১২০, PQS ৬০/১৫০, Cosmetics Corner ৬০/১২০, MedEasy ৪৯/৪৯, BabyCare ৭০/১৬০, Emart ১০০/১০০, Genten ৭০/১৩০, Apple Gadgets ৬০/১৩০…)। ৫টা ঠিক: BanglaShoppers ৬০/৬০→৬০/১২০, Barton ৭০/১৩০→৬০/১২০, Dhaka Step ৭০/৭০→৭০/১২০, The Mall BD ৭০/৭০→৬০/৯৯, Aromyeo (নতুন) ৭০/১৩০ (`20261221140000_store-policy-fixes.sql`)। সাধারণ ধরন: বেশিরভাগে ঢাকা < বাইরে; কিছু ফ্ল্যাট (১২০/১২০, ৭৫/৭৫); ২০০০–৪৫০০+ অর্ডারে ফ্রি।
- **রেঞ্জ আর ওজনভিত্তিক নোট (২১ ডিসেম্বর):** `dhakaMax`/`outsideMax` যোগ (দোকান আর rule-এ), UI-তে `৳১০০–১১০` দেখায়; Mobile Buzz ঢাকা ১০০–১১০, Kry-এর গ্যাজেট ৮০–১০০ (`20261221150000_delivery-ranges.sql`)। ১ কেজির বেশি পার্সেল (Mobile Buzz) আর হোম অ্যাপ্লায়েন্সের ওজনভিত্তিক চার্জ (Kry) `shipping-notice` নোটে।

- **Return / replacement / warranty সার্ভে (২১ ডিসেম্বর):** ১০২ দোকানের ৭৪টায় return/warranty নীতি পাওয়া গেছে। ফেরতের উইন্ডো ২ দিন (eFamas, IndianMartBD) থেকে ৩০ দিন (Skin Revive BD) — সবচেয়ে সাধারণ ৭ দিন; replacement-ও সাধারণত ৭ দিন, ডিভাইসে ১০ দিন (Diamu, Rio, Mobile Buzz), Rio-তে ফোনে ১ বছরের instant replacement। ওয়ারেন্টি: Apple ১ বছর international, ল্যাপটপ ১–৩ বছর, অ্যাপ্লায়েন্সে motor/parts/service আলাদা মেয়াদ, accessories-এ প্রায়ই নেই; refund process সাধারণত ৩–১০ কর্মদিবস। শুধু স্পষ্ট ফেরত-উইন্ডো `returnDays`-এ বসানো হয়েছে (১২ দোকান, `20261221160000_return-windows.sql`) — refund-প্রসেসিংয়ের দিন নয়; warranty অফার-ভিত্তিক, worker পণ্যের পাতা থেকে ভরে।

- **নীতি-লিংক DB-তে (২১ ডিসেম্বর):** প্রতিটা দোকানের পাওয়া delivery / return / warranty নীতির ঠিকানা `sellers.delivery.links`-এ সেভ (`20261221170000_policy-links.sql`) — ৭৪ দোকানে মোট ১৩২টা লিংক, একই URL/ধরন বা দোকানের বাইরের ডোমেইনের লিংক বাদ। দোকানের পাতায় এগুলো পিল হিসেবে দেখা যায়, তাই পড়া তথ্য হারায় না।

## Kemei KM-234 warranty যাচাই (২১ ডিসেম্বর)

- **Star Tech:** "01 Month Warranty (For Warranty must claim with box and accessories)" — দোকানের ১ মাস, বাক্স+এক্সেসরি লাগবে; hotline 16793, webteam@startechbd.com, Star Tech service centre/কুরিয়ার।
- **Vertech:** "No Warranty" — আগের parser "EMI Up to 36 months" ধরে ভুল করে ৩৬ মাস বসিয়েছিল; এখন `warranty_months=null`।
- **Shaver Shop:** "6 Months Motor service warranty"।
- **Salextra:** "Seller warranty — 1 Year Motor Warranty" (বর্ণনায় "12 Months Service Warranty")।
- **Shei Tech:** "Warranty: 7 Days" (দিনের হিসাব, `warranty_months` খালি)।
- **Apple Gadgets / Gadget Breeze:** পাতায় পণ্যের নিজের warranty লেখা নেই, তাই `unknown` রেখে "ওয়ারেন্টি জেনে নিন" দেখানো হয়।
- ৫টা দোকানের offer-এ `warranty_source='admin'` + `warranty_checked_at=now()` বসানো হয়েছে (`20261221180000_km234-warranty-fix.sql`), যাতে worker পরে অক্ষত রাখে। `data/catalog/trimmer.json` + `scripts/import-catalog.mjs` দিয়ে seed-এও একই তথ্য admin source হিসেবে যায়।

## Migration

- `supabase/migrations/20261220090000_warranty-delivery.sql` — enum + ৪ কলাম, `categories.delivery_class` (device তালিকা স্পষ্ট, বাকি সব accessory), Vertech-এর আসল delivery JSON, HP 255R ফিক্স (CT9L8AT → ৳77,500 out of stock; AD1U9ET নতুন variant+offer ৳79,999 in stock), Vertech-এর ৩ অফারে ঘোষিত warranty। সব হিসাব দোকানের পাতা থেকে, যাচাই ২০ ডিসেম্বর।
- `supabase/migrations/20261221090000_offer-delivery.sql` — `offers.delivery_dhaka / delivery_outside / delivery_source / delivery_checked_at` আর `warranty_source / warranty_checked_at`। `npm run db:push` করে deploy করতে হবে; না চালালে worker-এর নতুন কলাম লেখা ব্যর্থ হবে (তাই push আগে, deploy পরে)।
- `supabase/migrations/20261221100000_delivery-class-specific.sql` — `products.delivery_class` (পণ্যের নিজের শ্রেণি override) আর `speaker`/`watch` ক্যাটাগরি accessory (Vertech নীতি আর ১৪টা পণ্যের নীতির প্রমাণে)।
- `supabase/migrations/20261221110000_speaker-device.sql` — speaker আবার device: Vertech-এর ১১টা speaker পাতাই ঢাকা/বাইরে ৳২২০ দেখায়, তাই accessory নয়; watch/eardbuds/trimmer-ই accessory (৳৬০/১৩০)।
- `supabase/migrations/20261221180000_km234-warranty-fix.sql` — KM-234-এর ৫টা offer-এর যাচাই করা warranty ডেটা (Star Tech ১ মাস দোকান, Vertech no warranty + ভুল ৩৬ মাস বাদ, Shaver Shop ৬ মাস সার্ভিস, Salextra ১ বছর দোকান, Shei Tech ৭ দিন); `warranty_source='admin'`। ২১ ডিসেম্বর `npm run db:push` চালানো হয়েছে।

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
- [ ] `npm run db:push` (migration `20261221100000_delivery-class-specific.sql`: `products.delivery_class`, speaker/watch accessory) → push → rebuild; Vertech-এর earbuds/speaker/watch/trimmer-এ চার্জ মিলিয়ে দেখা
- [x] **২১ ডিসেম্বর আরও যাচাই:** Vertech-এর ২৮টা পণ্য-পাতা পড়ে শ্রেণি মিলানো (speaker ২২০ = device; watch/earbuds/trimmer ১৩০ = accessory); JSON-LD-র একক `maxValue` শুধু `outside` হিসেবে লেখা হয়; UI-তে ঘর ধরে merge (`deliveryDhaka` না থাকলে rule-এর ঢাকা রাখা) — `20261221110000_speaker-device.sql`
- [x] `docs/schema-diagram.html` আপডেট (নতুন কলামসহ)
- [x] **লাইভে নেওয়া (২০ ডিসেম্বর)**: `npm run db:push` → git push → rebuild deploy — লাইভ যাচাই করা। শিক্ষা: প্রোডাকশনে `sellers.id` uuid ("vertech.com.bd" সাইটের alias শুধু), migration-এ website দিয়ে খুঁজতে হয়; লাইভে দোকানের URL-ও uuid (`/seller/<uuid>/`, sitemap দেখে) — `catalog.generated.ts`-এর slug id শুধু dev-pipeline-এর।
- [x] লাইভ যাচাই (dordam.app): HP 255R 16GB-তে Vertech row — "সার্ভিস ১ বছর" সবুজ badge, CT9L8AT ৳৭৭,৫০০ স্টকে নেই, "সারা দেশে ডেলিভারি +৳২২০" (laptop=device tier ✓), "ক্যাশ অন ডেলিভারি", warranty note; Vertech দোকানের পাতায় পিকআপ ফ্রি, এক্সেসরি ৳৬০/১৩০ rule, Return & Refund + অগ্রিম লিংক
- [ ] **AD1U9ET পিকারে দৃশ্যমান করা**: v2 (CT9L8AT) আর v3 (AD1U9ET)-এর RAM/স্টোরেজ/CPU attribute একই — ভ্যারিয়েন্ট পিকার একটাই দেখায়, তাই AD1U9ET-এর ৳৭৯,৯৯৯ অফার (আর Dazzle-এর ৳৮৬,৯৯৯ — discover নিজেই v3-তে বসিয়েছে) টেবিলে আসে না। সমাধানের রাস্তা: পিকারে একই-attribute ভ্যারিয়েন্টের অফার union করা, বা পিকারে label-ভিত্তিক আলাদা এন্ট্রি
- [x] **২১ ডিসেম্বর KM-234 warranty:** Star Tech-এর ভুল "ব্র্যান্ড ওয়ারেন্টি" fallback ধরা; ৭ দোকানের পাতা ও নীতি যাচাই; ৫টা offer-এর warranty ডেটা ফিক্স (`20261221180000_km234-warranty-fix.sql`), neutral unknown label, condition লেবেল official/unofficial, parser `blockText` + EMI/no_warranty fix, seed sync
- [x] **২১ ডিসেম্বর seller details:** দোকানের পণ্য তালিকায় condition লেবেলের বদলে প্রতিটা offer-এর আসল warranty দেখানো হয় (এক হলে পণ্যের নিচে, ভিন্ন হলে "ওয়ারেন্টি দোকানভেদে" + প্রতি chip-এ আলাদা); Vertech-এর Enchen/Kemei এখন "ওয়ারেন্টি নেই" দেখাবে
- [x] **লাইভে নেওয়া ও যাচাই (২১ ডিসেম্বর):** migration `20261221180000_km234-warranty-fix.sql` → `npm run db:push` → commit/push → rebuild deploy। KM-234 পাতায় ৭ দোকানের badge/নোট, condition ফিল্টার "অফিসিয়াল/আনঅফিসিয়াল", আর Vertech দোকানের পাতায় Enchen/Kemei "ওয়ারেন্টি নেই" যাচাই করা
- [ ] পরের দোকানের warranty সংগ্রহ: scrape/agent-এ দোকানের পণ্য-পাতার warranty-লাইন পার্স করে `warranty_*` ভরানো; প্রথম পাইলট Vertech (চলেছে)
- [ ] P2 (স্থগিত): "সম্ভাব্য মোট" (দাম+ডেলিভারি) sort, structured advance ফিল্ড
- [x] **২২ ডিসেম্বর: অফার-সারির লেখা ফিক্স** — warranty badge-এ যে নাম আছে ("ব্র্যান্ড ওয়ারেন্টি") সেটা নিচের ShieldCheck লাইনে আবার দেখানো বন্ধ (`OffersTable` badge-এর সাথে মিলে যাওয়া অংশ বাদ দেয়); delivery লেবেল "বাইরে" → "ঢাকার বাইরে" (bn/en), তাই শুধু বাইরের চার্জ জানা থাকলেও ("ঢাকার বাইরে +৳২২০") বোঝা যায় কোন এলাকার। typecheck/lint/build পাস।
- [x] **২২ ডিসেম্বর: ডেলিভারি চিপ আর warranty badge** — পণ্য পাতার চিপ এখন ঢাকা+বাইরে সব চার্জের রেঞ্জ (আগে শুধু ঢাকা, তাই শুধু বাইরের চার্জ জানা দোকান বাদ পড়ত); badge-এ `service`/`shop` এখন আলাদা ("সার্ভিস ওয়ারেন্টি"/"দোকানের ওয়ারেন্টি"), আগে দুটোই "দোকানের ওয়ারেন্টি" দেখাত। typecheck/lint/build পাস।
