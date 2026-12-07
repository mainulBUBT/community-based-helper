# দরদাম: প্রজেক্ট ইনডেক্স

বাংলাদেশের দোকানগুলো থেকে একই পণ্যের দাম পাশাপাশি দেখানোর PWA। নাম **দরদাম** (Dordam), slogan "আগে দাম যাচাই, তারপর স্মার্ট কেনা"। এখন মোবাইল, ল্যাপটপ, ট্যাবলেট, ডেস্কটপ, স্মার্টওয়াচ, অডিও, ব্লুটুথ স্পিকার, পোর্টেবল SSD, পাওয়ার ব্যাংক, মনিটর, চার্জার, চার্জার ফ্যান, পানির ফিল্টার, মেকআপ, স্কিনকেয়ার, স্নিকার্স, বেবি পণ্য, ট্রিমার, মধু, খেজুর আর খেজুরের গুড়; পরে অন্য পণ্যও আসবে।

এই ফোল্ডার মানুষ আর AI এজেন্ট দুজনের জন্য। কাজ শুরুর আগে এই ফাইল, তারপর যে ফিচারে কাজ করবেন তার ফাইল পড়ুন। কাজ শেষে সেই ফাইলের টাস্ক টিক দিন আর নিচের ট্র্যাকারে স্ট্যাটাস বদলান।

**চিহ্ন:** ✅ শেষ · 🟡 আংশিক · ⛔ আটকে আছে · ⬜ শুরু হয়নি

## এখনই যা করতে হবে

Supabase, Cloudflare আর ডোমেইনে চালু করার পুরো ধাপ: **[setup-guide.md](setup-guide.md)**

ফ্রি সার্ভিসের সীমা আর কবে শেষ হতে পারে: **[free-tier-limits.md](free-tier-limits.md)**

নতুন পণ্য বা দোকান যোগের নিয়ম: আগে **[strict-rules.md](strict-rules.md)** (কঠোর নিয়ম, বাধ্যতামূলক), তারপর **[adding-products.md](adding-products.md)** (ধাপে ধাপে)

এজেন্ট দিয়ে পণ্য যোগ, ভার্সন, discover আর বাদের পুরো কাজের ধারা: **[agent-workflow.md](agent-workflow.md)**

আয়, ট্রাফিক আর ডেটার উন্নতির ক্রমিক তালিকা (৬ ডিসেম্বরের অডিট): **[improvements.md](improvements.md)**

1. ✅ **Supabase প্রজেক্ট** `fwcmpzdsbdbslollqxjk` খোলা, ৬টা migration চলেছে, `seed.sql` চালানো হয়েছে (`npx supabase db push --include-seed`)।
1a. ✅ migration `20261021150000_catalog-settings-sync.sql` চালানো (২৩ অক্টোবর যাচাই) (`npm run db:push`): ক্যাটাগরির ভেতরের ভাগ (`parent`), ডেস্কটপ/অডিও/ইয়ারবাড/হেডফোন, আর নতুন সেটিংস (English slogan, About লেখা, দেশের নোট)। আগের migration ফাইলে এগুলো পরে যোগ হয়েছিল, তাই আগে push হয়ে থাকলে ডেটাবেসে নেই; এই migration নিরাপদে দুটোই সামলায়। seed ও বসানো আছে (ক্যাটালগ ফাইল থেকে এখন ২৪৬ পণ্য, ১,৪১৯ দাম, ১৪ ক্যাটাগরি; ২৬ অক্টোবর অডিওতে নেকব্যান্ড ২৬ পণ্য, ১১৭ দাম (প্রতিটা ২+ দোকানে, ২২টা ৩+; seed এখনো চালানো হয়নি); ২৫ অক্টোবর ল্যাপটপে HP ProBook 460 G11 আর ThinkPad E14 Gen 6/Gen 7 — ৩ পণ্য, ১১ ভার্সন, ১৮ দাম, part number মিলিয়ে (L14/X1 Carbon-এ দাম-সহ ৩ দোকান নেই, কারণ data-sources-এ); ২৬ অক্টোবর ডেস্কটপে আরও ২ পণ্য, ৬ দাম — ৩+ দোকান শর্তে বাজারে এটুকুই; ২৫ অক্টোবর ডেস্কটপে Windows ব্র্যান্ড টাওয়ার ৫ পণ্য, ২৮ দাম যোগ হয়েছে — সাথে Apple-এর ৪টা; আর চার্জার ৫ পণ্য, ২৬ দাম ও চার্জার ফ্যান ৯ পণ্য, ৪৪ দাম, প্রতিটা ৪+ দোকানে, দেখুন [data-sources](features/17-data-sources.md); আগের হিসাব: স্কিনকেয়ার ২৯ পণ্য, ১০৮ দাম; পাওয়ার ব্যাংক ১৩ পণ্য, ২৫ দাম; স্নিকার্স ২০ পণ্য, ৭০ দাম; মনিটর ১২ পণ্য, ২৫ দাম)।
1b. ✅ migration `20261021160000_category-axes-slug.sql` চালানো; laptop/desktop এর cpu/gpu একবার হারিয়ে ছিল, `20261022190312_category-axes-reenable.sql` দিয়ে আবার বসানো (২৩ অক্টোবর) (উপরের সাথে একসাথে `npm run db:push` হলেই হবে): ভার্সনের ঘরের তালিকা ৭ থেকে ১২টা (gpu, cpu, resolution, battery, capacity), ল্যাপটপ/ডেস্কটপে gpu/cpu চালু, আর `categories.slug` বদলানো আটকানোর trigger। `20261023_add_wattage_axis.sql`-এ ১৩তম ঘর `wattage` (চার্জার); ২৫ অক্টোবর থেকে অ্যাপ কোডও এটা চেনে (লেবেল "ওয়াট", `20W` পার্স, সংখ্যা-ক্রম)। কোড এরই মধ্যে নতুন ঘর আর অ্যাডমিন ফর্ম (ট্যাব-ধরে নাম, আইকন বাছাই, মূল ভাগ) সাপোর্ট করে।
2. ⬜ নিজেকে অ্যাডমিন বানানো, Authentication এর সেটিং আর Turnstile secret। দেখুন [setup-guide](setup-guide.md) ধাপ ১ আর ৮।
3. ✅ GitHub secret/variable বসানো; Cloudflare Pages প্রজেক্ট `dordam` খোলা।
4. ✅ প্রথম deploy হয়েছে, সাইট `https://dordam.app` এ চালু (`https://dordam.pages.dev` ও খোলে)।
5. ⬜ অ্যাডমিনে AI সেটিংস, তারপর `prices` আর `discover` একবার হাতে চালিয়ে বার্তা দেখা। দেখুন [workers](features/12-workers-cron.md)
6. ✅ **ডোমেইন** `dordam.app` চালু: nameserver Cloudflare এ, Pages এ custom domain, `www.dordam.app` → `dordam.app`। দেখুন [setup-guide ধাপ ৫](setup-guide.md)।
7. ✅ GitHub Variable `SITE_URL = https://dordam.app` আর `rebuild` হয়েছে; live canonical, `robots.txt`, `sitemap.xml` এখন `dordam.app`।
8. ⬜ Supabase → Authentication → URL Configuration: Site URL `https://dordam.app`, Redirect `https://dordam.app/admin/`। Turnstile widget এ `dordam.app` আছে ✅।
9. ✅ Google Search Console: Domain property `dordam.app` যাচাই (২৬ অক্টোবর, "Domain name provider" দিয়ে, Cloudflare এ Google এর বসানো TXT রেকর্ড, মুছবেন না)। `sitemap.xml` জমা, Success, ৭৩৪ পেজ পাওয়া গেছে।
10. ⬜ অ্যাডমিন → সেটিংস: যোগাযোগের ইমেইল/ফোন, About পাতার লেখা, দেশের নোট মিলিয়ে নেওয়া। অ্যাডমিন → পণ্য: দোকানের দামে দেশের নাম এক রকম করা (যেমন "Japan/Middle East" → "Japan")।
12. ⬜ **২৫ অক্টোবরের নিরাপত্তা কাজ লাইভে নেওয়া, এই ক্রমেই** (উল্টো ক্রমে করলে দাম জানানো আর অ্যাডমিনের AI সেটিংস ভাঙবে; `main` এ push করলেই `rebuild` deploy করে, তাই git push সবার শেষে):
    1. Cloudflare → Turnstile এর secret key দিয়ে: `npx supabase secrets set TURNSTILE_SECRET=...`
    2. `npx supabase functions deploy submit-price` (JWT যাচাই `config.toml` এ বন্ধ, Turnstile ফাংশন নিজে দেখে)।
    3. `npm run db:push` (২৬ অক্টোবরের `20261026160000_hidden-product-read.sql` ও এতে যায়: লুকানো পণ্যের ভার্সন/দাম REST এ বন্ধ)। "inserted before the last migration" ধরনের আপত্তি এলে `npx supabase db push --include-all` (পুরনো `20261023_add_wattage_axis.sql` নিরাপদে আবার চলতে পারে)।
    4. SQL Editor এ GitHub token Vault এ: `select vault.create_secret('<token>', 'github_token');` তারপর `update private_settings set value = value #- '{github,token}';`। token টা শুধু এই repo র `Actions: write` scope এর fine-grained হলে ভালো।
    4b. Cloudflare → Pages প্রজেক্ট → Settings → Variables and Secrets (Production): `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, আর secret `PROXY_KEY` (`openssl rand -hex 32`)। এগুলো ছাড়া `/api/track`, `/api/alerts` 503 দেবে (সাইট চলবে, শুধু ভিজিট গোনা আর alert বন্ধ)।
    5. তারপর git push (deploy)। CSP এখন শুধু `fwcmpzdsbdbslollqxjk.supabase.co` এ যেতে দেয়; Supabase এর custom domain ব্যবহার করলে `public/_headers` এ সেটা বসান।
    6. deploy এর পর: দাম জানানো একবার পাঠিয়ে দেখা, আর `rate_limits` এ `views:ip` সারি আসছে কিনা।
    7. সব ঠিক চললে SQL Editor এ `select vault.create_secret('<PROXY_KEY এর মান>', 'proxy_key');` — এরপর থেকে `page_views`/`watch_prices` শুধু সাইটের Function দিয়ে, সরাসরি Supabase এ নয়। (Vault আগে আর Pages secret পরে দিলে মাঝের সময়ে ভিজিট আর alert চুপচাপ বাদ পড়বে, ক্ষতি নেই।) ঐচ্ছিক: Security → WAF → Rate limiting rule, পথ `/api/`, IP ধরে ১০ সেকেন্ডে ৩০।
13. ⬜ **২৬ অক্টোবরের দামের ধরন আর স্নিকার্স লাইভে নেওয়া, এই ক্রমে:** `npm run db:push` (দুটো migration: `20261026100000_category-conditions.sql` তারপর `20261026100100_sneakers-replica.sql` — দ্বিতীয়টা পুরনো ২০টা স্নিকার্স মোছে), সাথে সাথে `npx supabase db query --linked -f supabase/seed.sql` (নতুন নামে স্নিকার্স, নেকব্যান্ড, রাউটার আর মধু/খেজুর বসে; মধু-খেজুরের ক্যাটাগরি `20261026140000_honey-dates-categories.sql`-এ; রাউটারের `20261026110000_router-category.sql` একই push-এ চলে), তারপর deploy। seed না চালালে মাঝের সময়ে সাইটে স্নিকার্স থাকবে না। দেখুন [data-sources](features/17-data-sources.md)।
14. ✅ **মেকআপ লাইভে নেওয়া (২৬ অক্টোবর migration আর seed চালানো):** `npm run db:push` (migration `20261026120100_makeup-verify-note.sql`: `makeup` ক্যাটাগরি আর `verify_note` কলাম, কন্ডিশনের migration-এর পরে চলে), তারপর seed (১৮ পণ্য, ১৭০ দাম, নতুন দোকান Beauty Booth, ALZAK, BD Amajan Shop, UK Direct BD, Skin Revive BD), তারপর `rebuild`। দেখুন [data-sources](features/17-data-sources.md)।
13. ✅ **পানির ফিল্টার লাইভে নেওয়া (২৬ অক্টোবর migration আর seed চালানো):** `npm run db:push` (migration `20261026054934_water-purifier-category.sql`, ক্যাটাগরি আগে লাগে), তারপর `npx supabase db query --linked -f supabase/seed.sql` (৭ পণ্য, ২৩ দাম, নতুন দোকান MK Electronics আর Othoba), তারপর `rebuild`। দেখুন [data-sources](features/17-data-sources.md)।
15. ⬜ **২৬ অক্টোবরের মোবাইল/ট্যাবলেট কাজ লাইভে নেওয়া, এই ক্রমে** (Honor, Tecno, Infinix, Motorola-র ৩৪ পণ্য; ১টা দোকানের ১২টা পণ্যে নতুন দাম; নতুন দোকান Arafa Telecom আর Mobile Buzz BD): (১) `workers/probe.ts` push করে GitHub Actions-এর `probe-stores` পাস দেখা, (২) `npm run db:push` (migration `20261026150000_tablet-variant-labels.sql`, ট্যাবলেটের "Standard" ভার্সনের নাম বদলায়), (৩) `npx supabase db query --linked -f supabase/seed.sql`, (৪) `rebuild`। Motorola-র অফিসিয়াল দাম খালি (বাংলাদেশে অফিসিয়াল বিক্রি নেই)। দেখুন [data-sources](features/17-data-sources.md)।
16. ✅ **২৭ অক্টোবরের বেবি পণ্য লাইভে নেওয়া (২৭ অক্টোবর migration, seed, deploy হয়েছে; `probe-stores`-এ eFamas খোলে):** (১) `npm run db:push` (migration `20261027100000_baby-categories.sql`: `baby`, তার ভেতরে `diapers` আর `baby-care`; ক্যাটাগরি seed-এর আগে লাগে), (২) `workers/probe.ts` push করে `probe-stores`-এ নতুন দোকান eFamas পাস দেখা, (৩) `npx supabase db query --linked -f supabase/seed.sql` (২৭ পণ্য, ২১৮ দাম, প্রতিটা ভার্সন ২+ দোকানে), (৪) `rebuild`। দেখুন [data-sources](features/17-data-sources.md)।
17. ⬜ **২৮ অক্টোবরের অ্যাডমিন "ফ্রি সীমা" পাতা:** git push-এর আগে `npm run db:push` (migration `20261028100000_usage-stats.sql`: `private_settings.usage` কলাম, `usage_stats()` আর ভিজিটর পাতার "এখন সাইটে"-র `visitors_online()`)। না চালালে পাতাটা ভুল দেখাবে আর rebuild ফাইল-গোনা লিখতে পারবে না (deploy তবু হবে)। ফাইল আর শেষ commit-এর সংখ্যা আসে পরের rebuild-এর পরে।
18. ⬜ **২৮ অক্টোবরের পুরনো-কিন্তু-চলতি মডেল লাইভে নেওয়া:** `npx supabase db query --linked -f supabase/seed.sql`, তারপর `rebuild` (migration লাগে না)। ১৩৩ পণ্য, ৩৬২ ভার্সন, ১,৫৮৮ দাম: MacBook Air M1–M4, MacBook Pro/mini/Studio M4, iMac M3, iPhone 13–16, Samsung S24/S25/Fold7/A/M, Pixel 9/10, Redmi/POCO/OnePlus/Nothing, ৩৪টা ট্যাব। নিয়ম: পণ্যে দামসহ ২টা দোকান থাকলেই চলে। একই seed-এ মধু ১৩ থেকে ২১ পণ্য (৯৬ দাম), খেজুরে নতুন 250g আর আরও দাম (৪১)। দেখুন [data-sources](features/17-data-sources.md)।
19. ⬜ **২৯ অক্টোবরের খেজুরের নতুন দোকান আর ভাঙা লিংক লাইভে নেওয়া, এই ক্রমে:** (১) `workers/probe.ts` push করে GitHub Actions-এর `probe-stores`-এ Haramain, Khaas Food, Holy Basket আর নতুন Trek N Tread পাস দেখা, (২) `npm run db:push` (migration `20261029063958_trekntread-new-links.sql`: Trek-এর পুরনো লিংক নতুন লিংকে, NB 530-এর Trek দাম মোছা), (৩) `npx supabase db query --linked -f supabase/seed.sql` (খেজুরে ১৩টা দাম আর ৩টা দোকান, Series 11-এর Star Tech 46mm), (৪) `rebuild`। দেখুন [data-sources](features/17-data-sources.md)।
20. ⬜ **২৯ অক্টোবরের খেজুরের গুড় লাইভে নেওয়া** (১৯ নম্বরের সাথে একসাথে করা যায়): `npm run db:push` (migration `20261029072325_date-jaggery-category.sql` আর `20261029100645_organic-foods-parent.sql`: নতুন মূল ক্যাটাগরি "অর্গানিক খাবার", তার ভাগ মধু, খেজুর, খেজুরের গুড়; আর `20261029101029_accessories-parent.sql`: "এক্সেসরিজ", তার ভাগ চার্জার (পাওয়ার ব্যাংক আর চার্জার ফ্যান আলাদা মূল ক্যাটাগরি); আর `20261029115441_laptops-tba-cleanup.sql`: এক দোকানে নেমে যাওয়া ৬টা ল্যাপটপ মোছে; ক্যাটাগরি seed-এর আগে লাগে), তারপর `npm run db:seed` (গুড়ের ৬ পণ্য, ১২ দাম; খেজুরে অ্যাম্বার, মাশরুক, দাব্বাস; ল্যাপটপে ২৩টা নতুন মডেল), তারপর `rebuild`। দেখুন [data-sources](features/17-data-sources.md)।
21. ⬜ **৩০ অক্টোবরের Aureva আর Korean Skincare BD লাইভে নেওয়া** (migration লাগে না): `npm run catalog:specs`, তারপর `npm run catalog:build` (sites থেকে sellers-এ দুই দোকানই নিজেই বসবে), তারপর `npx supabase db query --linked -f supabase/seed.sql`, তারপর `rebuild`। স্কিনকেয়ারে Aureva ১৩ পণ্যে ১৪ দাম (check ১৪/১৪) আর Korean Skincare BD ১১ পণ্যে ১১ দাম (check ১১/১১)। দেখুন [data-sources](features/17-data-sources.md)।
22. ⬜ **৩১ অক্টোবরের কয়েকটা AI সেটআপ:** deploy-এর পরে অ্যাডমিন → অটোমেশন ও AI → AI সেটআপে সেটআপগুলো পছন্দের ক্রমে যোগ করুন (migration লাগে না)। দেখুন [llm](features/13-llm.md)।
23. ⬜ **৩১ অক্টোবরের ট্রিমার লাইভে নেওয়া** (migration `20261031120000_trimmer-category.sql` চলেছে, কোড push হয়েছে; বাকি): `npm run db:seed` (পুরো ফাইল এক অনুরোধে 413 দেয়; ৩৫ পণ্য, ১৮২ দাম, বেশিরভাগ ৪+ দোকানে, ৪টা বাজেট মডেল ৩ দোকানে; ছেলে-মেয়ের ট্রিমার, নাকের ট্রিমার আর শেভারসহ; একই seed-এ বাজেটের ১৮টা TWS ইয়ারবাড, ১৩৫ দাম), তারপর `rebuild`। সার্চে "tws" লিখলে এখন ইয়ারবাড আসে। দেখুন [data-sources](features/17-data-sources.md)।
24. ⬜ **৩১ অক্টোবরের AI ম্যানেজার চালু করা:** [ai-manager](features/19-ai-manager.md)-এর "চালু করার ধাপ" (wrangler login, `npm run agent:deploy`, দুটো secret, GitHub-এ `MANAGER_URL`, তারপর `rebuild`)।
25. ⬜ **১ নভেম্বরের ৩টা নতুন দোকান লাইভে নেওয়া** (migration লাগে না): `npm run catalog:specs` (প্রয়োজন হলে), তারপর `npx supabase db query --linked -f supabase/seed.sql` (নতুন seller: Shaver Shop, Trimmer Shop BD, Salextra), তারপর `npm run worker -- discover plan` একবার দেখে `discover` চালানো (বা রাতের cron), শেষে `rebuild`। Shaver Shop-এ ১৬টা, Trimmer Shop BD-তে ৯টা, Salextra-তে ৫০+ আমাদের পণ্যের দাম আসবে। Sara Lifestyle বাদ: ওদের Cloudflare `DordamBot` UA-কে সবখানে 403 দেয়। দেখুন [data-sources](features/17-data-sources.md)।
26. ⬜ **১ নভেম্বরের স্পিকার আর পোর্টেবল SSD লাইভে নেওয়া:** ক্যাটাগরি migration `20261101200000_speaker-ssd-categories.sql` আর ব্যাচ (`supabase/batches/2026-11-01-speaker-ssd.sql`: ২৪ পণ্য, ৩০ ভার্সন, নতুন দোকান UCC আর Skyland) ডিবিতে চলেছে; `discover` চলছে। বাকি: review_queue যাচাই করে `applyApproved`, এক দোকানে নেমে আসা ভার্সন বাদ, `rebuild`। প্রতিটা পণ্য ২+ দোকানে; Samsung T7 বাদ (শুধু Startech)। দেখুন [data-sources](features/17-data-sources.md)।
27. ⬜ **৫ নভেম্বরের মৌসুমি ক্যাটাগরি লাইভে নেওয়া:** (১) `npm run db:push` (migration `20261105100547_collection-categories.sql`: "শীতের পণ্য" ৩৬ পণ্যসহ, বন্ধ অবস্থায়; `20261105121152_agora-seller.sql`: নতুন দোকান Agora; `20261106170053_banner-source-stats.sql`: ব্যানার আর মৌসুমি টাইলের দেখা-ক্লিক গোনা — কোড deploy করার আগে এটা চালানো জরুরি, নইলে ব্যানারের ক্লিক জমবে না; `20261106192744_llm-key-remove.sql`: প্রোভাইডার মুছলে তার key-ও মোছে — না চালালে key থেকে যায়; `20261108032216_weak-products-page-only.sql`: ব্যানারের ঘটনা পণ্যের ভিউতে না মেশা), (২) git push (deploy; `probe-stores`-এ Agora পাস দেখা, তারপর `discover` চালানো), (৩) অ্যাডমিন → মৌসুমি ক্যাটাগরিতে চালু করে "সাইটে পাঠান", (৪) শীতের পাতা ঠিক থাকলে অ্যাডমিন → ব্যানারে পপআপ চালু করে আবার "সাইটে পাঠান"। উল্টো ক্রমে করলে মাঝের সময়ে অ্যাডমিনে ক্যাটাগরি সেভ হবে না। দেখুন [user-pages](features/02-user-pages.md)।
28. ⬜ **৮ নভেম্বরের পণ্যের অন্য নাম লাইভে নেওয়া:** `npm run db:push` (migration `20261108120000_product-tags.sql`: `products.tags`), তারপর git push। উল্টো ক্রমে করলে মাঝের সময়ে অ্যাডমিনে পণ্য সেভ ব্যর্থ হবে (ঘরটা ডেটাবেসে থাকে না); সাইট ভাঙে না। দেখুন [search](features/03-search.md)।
29. ⬜ **১০ নভেম্বরের ক্যাটালগ যাচাই লাইভে নেওয়া** (৭২৮ পণ্য, ৮,১৪৩ লিংক মিলিয়ে, migration লাগে না): (১) `npx supabase db query --linked -f supabase/batches/2026-11-10-catalog-audit-fix.sql` — ১০টা নতুন পণ্য (Galaxy Watch8 Classic, CeraVe Daily Moisturizing Lotion, Hydrating Cream-to-Foam আর Foaming Oil Cleanser, SKIN1004-এর ৫টা আলাদা Ampoule, WishCare Tinted Lip Balm), Cetaphil Moisturizing Cream 28g/100g আর Nivea Soft 75ml ভার্সন, ৫৫টা লিংক ঠিক পণ্যে সরানো (Arafa-র Redmi Note 15-এর ৩টাসহ), ৭৫টা ভুল লিংক বাদ (অন্য ব্র্যান্ড বা অন্য মডেল; যে লিংক অন্য পণ্যে ঠিকভাবে নেই শুধু তার জন্য প্রত্যাখ্যাত যাচাই সারি, যাতে আবার না বসে)। প্রতিটা সিদ্ধান্ত দোকানের পাতার আসল শিরোনাম পড়ে মেলানো; লিংকের নাম বিশ্বাসযোগ্য নয় (Apple Gadgets-এর `redmi-15-5g` পাতা আসলে Redmi 15 4G), যাচাই বাকির ৪১টার সিদ্ধান্ত, Samba Vegan আর SKIN1004 Ampoule 50ml লুকানো (১ দোকান), নতুনগুলোতে discover চাওয়া; (২) git push (ক্যাটালগ ফাইল আর `seed.sql` থেকেও ভুল লিংক বাদ); (৩) `local_prices` আর `prices` (অনুমোদিত দাম বসে), শেষে `rebuild`। নিয়ম: পণ্য মানে পুরো নাম আর ধরন; যাচাই বাকির নতুন ভার্সন যোগ হয় শুধু ৩+ চেনা দোকানে থাকলে।
30. ⬜ **১০ নভেম্বরের discover-এর যাচাই বাকি** (২৯ নম্বরের পরে): `npx supabase db query --linked -f supabase/batches/2026-11-10-review-30ml.sql` — SKIN1004 Poremizing Fresh আর Tone Brightening-এ 30ml ভার্সন (৬ আর ৪ দোকান, প্রতিটা পাতা খুলে মেলানো), ১০টা অনুমোদন (AI-র ভুল ৩টা বাতিল ফিরিয়ে), ৬টা বাতিল (১ দোকানের সাইজ), iStockBD iPhone 13-এর ভুল পড়া ৳৯৯,৯০০ বাতিল। অনুমোদিত দাম বসে পরের `local_prices`/`prices`-এ।
31. ⬜ **১২ নভেম্বরের worker দ্রুত করা লাইভে নেওয়া, এই ক্রমেই:** (১) `npm run db:push` (migration `20261112114500_discover-per-store.sql`: `sellers.discovered_at`, এখনকার শেষ চিহ্ন দিয়ে ভরা), (২) git push। উল্টো ক্রমে করলে `sellersByStore()` `sellers.discovered_at` না পেয়ে ব্যর্থ হয়: `discover`, `promos`, ডেলিভারি চার্জ আর `prices`-এর নতুন-ভার্সন ধাপ। তারপর পরপর দুটো `discover` দেখা: প্রথমটায় সব দোকান, দ্বিতীয়টায় শুধু `ohsogo`। দেখুন [worker-speed-plan](worker-speed-plan.md)।
32. ⬜ **১৪ নভেম্বরের RAM আর অটো-সিঙ্ক লাইভে নেওয়া, এই ক্রমেই:** (১) `npm run db:push` (migration `20261114034745_catalog-commit.sql` আর `20261114050429_ram-category.sql`); (২) `npx supabase db query --linked -f supabase/batches/2026-11-14-ram.sql` (১৪ পণ্য, ২১ ভার্সন, ৭২টা স্টকে থাকা দাম, এক্সেসরিজের নিচে `ram`); (৩) `npx supabase db query --linked -f supabase/batches/2026-11-14-macbook-air-m2-stock.sql`; (৪) push; বাকি দোকানের RAM-এর দাম discover খুঁজবে। matcher-এ নতুন: RAM-এ RGB আর সাধারণ মডেল আলাদা, ভার্সনে MHz না মিললে বসে না, একমাত্র ভার্সনের পণ্যে পাতার GB না মিললে বসে না। দেখুন [12-workers-cron](features/12-workers-cron.md)।
11. ✅ `/about/` পেজ (`/about/` বাংলা, `/en/about/` English), সব লেখা অ্যাডমিন থেকে বদলানো যায়।

33. ✅ **১–২ ডিসেম্বরের কমোডিটি পণ্য (গুড় আর মধুর ধরন) লাইভে নেওয়া (৩ ডিসেম্বর, মালিকের অনুমতিতে):** `npm run db:push` (migration `20261201090000_commodity-products.sql` — `products.commodity`, `offers.title`, `offers.brand`, weak_products-এ কমোডিটিতে ১ দোকান), `npm run db:seed` (১০ কমোডিটি পণ্য, ৫১ অফার — বাকিগুলো ডুপ্লিকেট দোকান-ভার্সন, সব অফারে brand আর title আছে), তারপর `feature/commodity-gur-modhu` ব্রাঞ্চ main-এ merge আর push — push-এ rebuild deploy চালু হয়ে লাইভে এসেছে (dordam.app-এ যাচাই করা)। ক্রম আর কাঠামো নিচে: (১) `npm run db:push` (migration `20261201090000_commodity-products.sql`: `products.commodity`, `offers.title`, আর `weak_products()`-এ কমোডিটিতে ১ দোকানই যথেষ্ট), (২) `npm run db:seed` (seed.sql এখন `commodity` আর `offers.title` কলামে লেখে — তাই (১) আগে, নইলে seed ভাঙে; ১০টা কমোডিটি পণ্য, ২৬ ভার্সন, ৬৪ অফার), (৩) `rebuild`। মালিকের ঠিক করা কাঠামো: একটা ধরন = একটা পণ্য (পাটালি/ঝোলা/নলেন/কিউব/পাউডার গুড়; কালোজিরা/সুন্দরবন/লিচু/সরিষা/মিশ্র ফুলের মধু), এক পণ্যে ভিন্ন ব্র্যান্ডের অফার, ওজন ভার্সনে; কমোডিটি পণ্যে ব্র্যান্ডের ঘরে জাত থাকে আর পাতায় সেই জাতই দেখায় (“সব ব্র্যান্ড” নয়), নাম খেজুরের নিয়মে (“Gur (খেজুরের পাটালি গুড়)”, “Honey (কালোজিরা ফুলের মধু)” — টাইটেলে “Patali Gur …”), দোকান-তালিকায় প্রতি অফারে ব্র্যান্ড লেবেল (নতুন `offers.brand`), দোকানের ব্র্যান্ড অফারের নিজের শিরোনামে থাকে। ডেমোতে দেখানো হয়েছে (`npm run dev -- -p 3100`, পণ্যের পাতা: `/product/khejur-patali-gur/`, `/product/khejur-jhola-gur/`, `/product/modhu-black-seed-flower-honey/`); ডেমোর দামগুলো স্ক্যানের সময়কার, লাইভে নতুন `discover`/`prices` দিয়ে বসবে। দেখুন [data-sources](features/17-data-sources.md)।

34. ✅ **গুড়-মধুর নতুন নির্ভরযোগ্য দোকান worker-এ যোগ (১ ডিসেম্বর, মালিকের অনুমতিতে ডিবিতে):** তিন দোকান — Root Foods (নাটোরের নিজস্ব কারখানা, BSTI/BCSIR), Kamran Honey (মধু বিশেষজ্ঞ, ৬ জাত), খাঁটি মধু ডটকম (WooCommerce) — `workers/stores/index.ts`-এ যোগ, সাথে নতুন `rootfoodsVariants` পার্সার (এক পাতায় JSON-LD offers অ্যারেতে ওজন-প্রতি অফার) আর khatimodhu-তে `wooVariants`। ১৯টা নতুন অফার বসেছে (Root ৪: পাটালি 1kg/৳৮০০, পাউডার 400g+150g, কিউব 400g; Kamran ১০: পাঁচ মধু জাতের 250g+500g; খাঁটি মধু ৫) — dordam.app-এ যাচাই করা। সাথে ম্যাচারের দুই ঠিক: `loadCatalog` এখন commodity ঘরও আনে, আর `findProducts` পাতার টাইটেলে কমোডিটি পণ্যকে জাত+নরম শব্দ মিলিয়ে আগে ভাবে (পুরনো লম্বা-নামের ব্র্যান্ড পণ্য আর চুরি করে না)। GhorerBazar (ওদের তথ্য পড়তে চাননি) আর Shwapno (নিষেধ) বাদ। দেখুন [data-sources](features/17-data-sources.md)।

35. ✅ **ধরন-ভিত্তিক মধু-কমোডিটি মার্জ (২–৩ ডিসেম্বর, মালিকের অনুমতিতে DB-তে):** মালিকের বানানো ১০টা কমোডিটি পণ্যের সাথে অন্য সেশনের ৩টা oil-ghee পণ্যও ডিবিতে ছিল, আর মধুর ৯টা পুরনো ব্র্যান্ড-পণ্য ছড়ানো — সব মিলিয়ে: মধুর ৯ ব্র্যান্ড-পণ্যের অফার ধরন-পণ্যে সরিয়ে **হার্ড-ডিলিট** (কালোজিরা ২৬ অফার/৯ দোকান, সুন্দরবন ১৯/৮, মিশ্র ১৭/৯, লিচু ২০/৮, সরিষা ১২/৬ — তাই `20261203090000_stale-commodity-cleanup.sql`-এ ওই slug-গুলোর active=false এখন no-op); ডুপ্লিকেট তেল-ঘি জোড়া এক করা — `sorisha-tel`→`mustard-oil` (এখন ১৭ অফার), `gawa-ghee`→`gawa-ghi` (এখন ৩৩ অফার); Ghorer Bazar-এর ৮ অফার বাদ (মালিকের সিদ্ধান্ত: ওদের তথ্য পড়তে চাননি)। অখণ্ডতা-পরীক্ষা সব পাস (৯,৮৩৮ অফারে শূন্য অনাথ/ডুপ্লিকেট)। দেখুন [data-sources](features/17-data-sources.md)।

36. ✅ **iNext (Friend's Telecom) দোকান যোগ (৭ ডিসেম্বর, মালিকের অনুমতিতে DB-তে):** Bashundhara City-র region-সেট দোকান (unofficial); ৫৩ পণ্যের sitemap, আমাদের ক্যাটালগে ৩৭ মেলে। পাতার JSON-LD দাম পুরনো থাকে বলে ভার্সন-দাম ওদের নিজের পণ্য-API থেকে (`inextProduct`: region × স্টোরেজ প্রতি দাম-স্টক, ছাড় না থাকলে `discountPrice` 0 আসে — regularPrice নেয়)। slug-এ ব্র্যান্ডের নাম নেই ("iphone-17-pro-max") বলে sitemapStore-এ নতুন `title` রুল: slug-এর শব্দ থেকে ব্র্যান্ড জোড়া ("apple iphone 17 pro max")। ম্যাচারে নেটওয়ার্ক-শব্দের ছাড়: নামে 4G/5G না থাকলেও চলে যদি পরিবারের কারও নামেই না থাকে ("Redmi 15 4G" পাতা "Redmi 15" এ বসে, "Note 14 5G" পাতা "Note 14 4G" এ বসে না)। দোকানের seller সারি `supabase/batches/2026-12-07-inext-seller.sql`; Mac mini M6-এর ২ অফার review_queue দিয়ে অনুমোদিত। বাকি পণ্যগুলো iNext-এই আছে যেগুলো আমাদের ক্যাটালগে নেই (Redmi K90, iQOO Z10 Turbo CN, Meizu Lucky 08, Moto G96, Edge 60 Fusion, Honor 600 Lite, AirPods 5, WiWU/Baseus-এর অ্যাক্সেসরি)। দেখুন [data-sources](features/17-data-sources.md)।

## ফিচার ট্র্যাকার

| # | ফিচার | অবস্থা | ফাইল |
|---|---|---|---|
| 1 | ডিজাইন সিস্টেম (রং, কম্পোনেন্ট) | ✅ | [01-design-system](features/01-design-system.md) |
| 2 | ইউজার পেজ (হোম, পণ্য, বিক্রেতা, সেভ, তুলনা) | ✅ পাশাপাশি তুলনা (৩টা পর্যন্ত), সম্প্রতি দেখা, কেনার পরামর্শ (১৫ নভেম্বর); মৌসুমি ক্যাটাগরি "শীতের পণ্য" (দেখানো/লুকানো শুধু অ্যাডমিনের চালু/বন্ধে), ডিল ফিড ("গত ৭ দিনে যেগুলোর দাম কমল", বেশি কমা আগে), তুলনা কার্ডে শুধু স্টকে থাকা দোকান, "একই ধরনের আরও সস্তা", পণ্যের হিরো কার্ড কমপ্যাক্ট, ভার্সনের এক-মানের ঘরও দেখায় | [02-user-pages](features/02-user-pages.md) |
| 3 | খোঁজা আর ফিল্টার | ✅ | [03-search](features/03-search.md) |
| 4 | বিক্রেতা, ফোন নম্বর, যাচাই ব্যাজ | 🟡 phone/area/address UI ও delivery অনিশ্চিত তথ্যের সতর্কতা; সব দোকানের source verification বাকি | [04-sellers](features/04-sellers.md) |
| 5 | ক্রেতার পাঠানো দাম | 🟡 | [05-price-reports](features/05-price-reports.md) |
| 6 | বাংলা/English আর লাইট/ডার্ক | ✅ | [06-i18n-theme](features/06-i18n-theme.md) |
| 7 | PWA (অ্যাপ নামানো, অফলাইন) | 🟡 স্প্ল্যাশ এখন শুধু অ্যাপ চালু হওয়ায়, রিফ্রেশে নয় | [07-pwa](features/07-pwa.md) |
| 8 | SEO | 🟡 | [08-seo](features/08-seo.md) |
| 9 | অ্যাডমিন প্যানেল | ✅ | [09-admin-panel](features/09-admin-panel.md) |
| 10 | লগইন | ⛔ | [10-auth](features/10-auth.md) |
| 11 | ডেটাবেস (Supabase) | ⛔ | [11-database](features/11-database.md) |
| 12 | দাম আনার worker আর cron | 🟡 দিনে ৬ বার cadence আর ফলব্যাক চেইন (Jina → Gemini) হয়েছে (৪ নভেম্বর); discover দোকান-প্রতি অগ্রগতি আর prices-এ ফলব্যাক একসাথে (১২ নভেম্বর, migration push বাকি); ম্যাচারে ব্র্যান্ডহীন লিস্টিং ফেরা + ইঞ্চি/কোর-জোড়া চেনা (২৪ নভেম্বর); Gemini key অ্যাডমিনে বসানো বাকি | [12-workers-cron](features/12-workers-cron.md) |
| 13 | AI (OpenAI-compatible LLM) | 🟡 ৫টা আগে-থাকা প্রোভাইডার (Gemini, Groq, OpenRouter, Cloudflare, Z.ai) + নাম দিয়ে যত খুশি OpenAI-compatible প্রোভাইডার | [13-llm](features/13-llm.md) |
| 14 | ভিজিটর গোনা আর লগ | 🟡 পপআপ ব্যানার আর মৌসুমি টাইলের দেখা-ক্লিক গোনা হয় (অ্যাডমিন → ভিজিটর; migration push করা বাকি) | [14-analytics-logs](features/14-analytics-logs.md) |
| 15 | দোকানের জন্য Telegram bot | ⬜ | [15-telegram-bot](features/15-telegram-bot.md) |
| 16 | Deploy আর ডোমেইন | 🟡 `dordam.app` চালু, SEO লিংক ঠিক; Auth URL, Search Console বাকি | [16-deploy](features/16-deploy.md) |
| 17 | ডেটার উৎস আর নিয়ম | ✅ সিদ্ধান্ত (১ নভেম্বর: Shaver Shop, Trimmer Shop BD, Salextra, UCC, Skyland যোগ; স্পিকার + SSD ব্যাচ)। কমোডিটি পণ্য: একটা পণ্য = একটা ধরন (গুড়ে পাটালি/ঝোলা/নলেন/কিউব/পাউডার, মধুে কালোজিরা/সুন্দরবন/লিচু/সরিষা/মিশ্র ফুল), ভিন্ন ব্র্যান্ডের অফার একই পণ্যে, ওজন ভার্সনে — অফারে দোকানের নিজের শিরোনাম; ব্র্যান্ডের ঘরে জাত, পাতায় স্লটে জাত, নাম খেজুরের নিয়মে (সাধারণ ইংরেজি + বন্ধনীর বাংলা), দোকান-তালিকায় অফারে ব্র্যান্ড লেবেল; নিয়মে কমোডিটিতে ১ দোকানই যথেষ্ট (১–২ ডিসেম্বর; ১০টা কমোডিটি পণ্য লাইভ + ৩টা oil-ghee, ৩ ডিসেম্বর db push + seed + merge main + deploy যাচাই); মধুর ৯ ব্র্যান্ড-ডুপ্লিকেট পণ্য ধরন-পণ্যে মার্জ করে মোছা, ডুপ্লিকেট তেল-ঘি জোড়া একত্র (২–৩ ডিসেম্বর), Ghorer Bazar অফার বাদ | [17-data-sources](features/17-data-sources.md) |
| 18 | নিরাপত্তা | 🟡 ড্যাশবোর্ড সেটিং বাকি | [18-security](features/18-security.md) |
| 19 | AI ম্যানেজার (Telegram আর অ্যাডমিনে কথা, সকালের রিপোর্ট, পাহারা) | 🟡 Tier 1/2 code আছে: hidden product add ও strict-gated publish; migration ২৬ নভেম্বর push হয়েছে, validation pass; deploy done (Nov 26); live test pending | [19-ai-manager](features/19-ai-manager.md) |

## পুরো প্ল্যান সংক্ষেপে

- **কী:** একই পণ্যের দাম কয়েকটা দোকান থেকে এনে পাশাপাশি দেখানো। যে দোকানের ওয়েবসাইট নেই (মার্কেটের দোকান, ফেসবুক গ্রুপ), তাদের ফোন নম্বর আর "যাচাই করা / যাচাই হয়নি" ব্যাজ দেখানো।
- **ক্যাটাগরি:** অ্যাডমিন থেকে বানানো যায় (`categories` টেবিল, ভেতরে ভাগও)। এখন মোবাইল, ল্যাপটপ, ট্যাবলেট, ডেস্কটপ, স্মার্টওয়াচ, অডিও (ইয়ারবাড, হেডফোন), পাওয়ার ব্যাংক, মনিটর, চার্জার, চার্জার ফ্যান, পানির ফিল্টার, মেকআপ, স্কিনকেয়ার, স্নিকার্স, বেবি পণ্য (ডায়াপার, বেবি কেয়ার), এক্সেসরিজ (চার্জার, পাওয়ার ব্যাংক, চার্জার ফ্যান; পরে কেবল, মাউস, কিবোর্ড, SSD, RAM) আর অর্গানিক খাবার (মধু, খেজুর, খেজুরের গুড়, তেল ও ঘি; পরে বীজ, বাদাম এখানেই ভাগ হবে)। Apple আলাদা ভাগ নয়, ব্র্যান্ড।
- **দোকান:** Star Tech, Gadget & Gear, Apple Gadgets, Sumash Tech, Kry International, Executive Machines, Motion View, Dazzle, Diamu, Gadget Breeze, MacZen BD, Three's, Splayd, Ragen, DOB Skateshop, Sneaker Zone, Trek N Tread, SneakersBD Official, Global Brand, MC Solution, PCB Store, Sell Tech, MK Electronics, Othoba, Beauty Booth, ALZAK, BD Amajan Shop, UK Direct BD, Skin Revive BD, Shei Tech, Dolbear, BabyCare, Zapatos, Haramain Store, Khaas Food, Holy Basket, Tech Marvels, iNext; স্কিনকেয়ারে Shajgoj, Arogga, Chaldal, BanglaShoppers, MedEasy, EmartWay, Beauty Line, Emart, Aromyeo, Korean Care, Skincare Shop, Cosmetics Corner, IndianMartBD, Beprincess, Color World, Glowella, OHSOGO, Chardike, Perfecto, Korean Mart BD, Klassy Missy, Lira Import, Her Happy Skin (কোনটা কীসের জন্য: [data-sources](features/17-data-sources.md))। এর বাইরে ক্রেতার পাঠানো দাম আর (পরে) Telegram bot। Pickaboo আর GadStyle আমাদের bot আটকায়, Rokomari আর The Mall BD GitHub Actions থেকে আটকায়, তাই বাদ; Choice Legacy-র পণ্যের পাতায় রেট লিমিট (~১ অনুরোধ/মিনিট), তাই বাদ।
- **বাদ:** Daraz (তাদের Terms এ দাম সংগ্রহ নিষেধ), Facebook scrape; ৮ নভেম্বর পুরোপুরি মোছা ১১টা দোকান: Ryans, TechLand, Pickaboo, GadStyle, Ghorer Bazar, Naturo BD, Hype Cave, Prime Nation, Sundora, Zapatos, ERRUMBD (দেখুন [strict-rules](strict-rules.md))। bot protection ফাঁকি দেওয়ার কোড লেখা হবে না, robots.txt মানা হয়।
- **সব ফ্রি:** Next.js static export, Cloudflare Pages, Supabase ফ্রি tier, GitHub Actions; AI এর জন্য মালিকের নিজের OpenAI-compatible সাবস্ক্রিপশন।
- **আয় (পরে):** Star Tech affiliate (৫%), দোকানের "verified listing"।

## স্ট্যাক

| অংশ | কী |
|---|---|
| ফ্রন্টএন্ড | Next.js 16 (App Router, `output: "export"`), React 19, Tailwind 4, lucide-react |
| ডেটা | Supabase (Postgres + Auth + RLS), ব্রাউজার থেকে সরাসরি `@supabase/supabase-js`; শুরুর আসল পণ্য আর দাম `data/catalog/*.json` থেকে `supabase/seed.sql` |
| worker | `workers/` (Node + tsx), GitHub Actions এ চলে |
| AI | যেকোনো OpenAI-compatible API, ঠিকানা আর key অ্যাডমিন সেটিংসে |
| হোস্টিং | Cloudflare Pages (static `out/` ফোল্ডার), ডোমেইন `dordam.app` (nameserver Cloudflare এ, `www` → apex) |

Supabase যুক্ত না থাকলে পুরো অ্যাপ `src/data/sample.ts` এর নমুনা ডেটায় চলে, অ্যাডমিন "ডেমো মোডে" খোলে।

## এজেন্টদের জন্য নিয়ম

- **ফোল্ডার:** `src/app` (রুট আর `*View.tsx`), `src/components/{ui,layout,product,seller,search,forms,admin}`, `src/hooks`, `src/services` (+ `services/admin`), `src/lib` (side effect), `src/utils` (pure ফাংশন), `src/config`, `src/types`, `src/data`, `src/i18n`। নতুন কোড এই কাঠামোতেই।
- **স্টাইল:** অপ্রয়োজনীয় কমেন্ট নয়, ছোট আর এক কাজের ফাইল, অর্থবহ নাম।
- **Next.js 16:** অপরিচিত API ব্যবহারের আগে `node_modules/next/dist/docs/` পড়ুন। static export, তাই server action বা runtime API route নেই।
- **লেখা:** ইউজারের দেখা সব লেখা `src/i18n/bn.ts` আর `en.ts` এ। স্বাভাবিক বাংলা লিখুন, "·" বা "—" দিয়ে লেবেল জোড়া দেবেন না। প্রতিটা পেজে "আমরা কীভাবে কাজ করি" ধরনের ব্যাখ্যা দেবেন না।
- **ডিজাইন:** কার্ড, চিপ, আইকন রাখুন। রং `src/app/globals.css` এর টোকেন থেকে নিন, হার্ডকোড হেক্স নয়। ডিফল্ট লাইট মোড আর বাংলা।
- **ডেটাবেস:** পুরনো migration বদলাবেন না, `npm run db:new` দিয়ে নতুন বানান।
- **চেক:** কাজ শেষে `npm run typecheck`, `npm run lint`, `npm run build`। UI বদলালে `npm run dev` (পোর্ট 3100) চালিয়ে ব্রাউজারে দেখুন।
- **পোর্ট:** এই প্রজেক্ট `3100` এ চলে। `3000` এ মালিকের অন্য প্রজেক্ট চলে।
- **ঝুঁকির কাজ:** commit, push, deploy, Supabase এ লেখা মালিকের অনুমতি ছাড়া নয়।

## পুরনো প্রজেক্ট

আগে এই repo তে "পথঘাট" ছিল। পুরো কোড লোকাল branch `archive/pothghat` এ রাখা আছে। তার লাইভ সাইট (pothghat.pages.dev) আর Supabase প্রজেক্ট `zoodmqxxbevlhepwoyjt` এখনো চালু, এই প্রজেক্ট থেকে ওগুলো ছোঁয়া যাবে না। পুরনো `.env.local` এখন `.env.local.pothghat` নামে আছে।

## কমান্ড

| কাজ | কমান্ড |
|---|---|
| ডেভ সার্ভার | `npm run dev` (launch.json এ পোর্ট 3100) |
| বিল্ড | `npm run build` (ফল `out/` এ) |
| টাইপ আর লিন্ট | `npm run typecheck`, `npm run lint` |
| নতুন migration | `npm run db:new <নাম>` |
| migration চালানো | `npm run db:push` |
| seed চালানো (৫০০KB টুকরায়, কারণ পুরো ফাইল এক অনুরোধে 413 দেয়); ১৪ নভেম্বর থেকে push-এর `rebuild` নিজেই নতুনটুকু তোলে, তাই সাধারণত লাগে না | `npm run db:seed` |
| worker পরীক্ষা (DB ছাড়া) | `npm run worker:dry` |
| সব দাম সিঙ্ক হয় কি না (DB ছাড়া) | `npm run worker:check` |
| নতুন দোকান কীভাবে পড়া যায়, তৈরি এন্ট্রিসহ (DB ছাড়া) | `npm run store:scan -- <ডোমেইন> [শব্দ]` |
| ব্লক হওয়া দোকান AI দিয়ে পড়া যায় কি না (DB ছাড়া, Gemini key লাগে) | `npm run worker:ai-check` |
| worker চালানো | `npm run worker <job>` |
| আসল ডেটার স্পেস আনা | `npm run catalog:specs` |
| আসল ডেটা থেকে নমুনা আর seed বানানো | `npm run catalog:build` |
