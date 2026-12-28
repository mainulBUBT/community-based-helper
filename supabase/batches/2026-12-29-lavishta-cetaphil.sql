-- ২০২৬-১২-২৯: Lavishta-র Cetaphil Moisturizing Cream — ঝুলে থাকা ম্যাচ আর পাতার দুই সাইজ।
-- পাতা (lavishta.com/products/cetaphil-moisturizing-cream-dry-for-very-dry-sensitive-skin) Shopify .js থেকে নিজে পড়া:
-- সাইজ দুটো "color" অপশনে — 85g ৳১,৩৫০ (কাটা ৳১,৬৯০), 550g ৳৩,৬৫০ (কাটা ৳৪,৫৭০) — দুটোই স্টক-আউট।
-- পার্সার রঙের ঘর ফেলে দেয় বলে দুই অপশনই লেবেলহীন (key "~") হয়ে যেত; workers/stores/parsers.ts-এ
-- সাইজ-লেখা ভ্যালু (85g/550g/500ml…) রঙ হিসেবে বাদ না-হওয়ার ঠিক, নইলে পরের prices run "~"-এর প্রথম সারি (550g-এর ৳৩,৬৫০) 85g-এ বসার ঝুঁকি।
begin;
-- ঝুলে থাকা ম্যাচ: AI-র আন্দাজ "Moisturizing Cream 85g" (৫৫%) — পাতার 85g অপশনের দামই ৳১,৩৫০ এবং বাজারে 85g-এর ঘরেই (৳১,১৪৫–১,৮৫০)।
update review_queue set status = 'approved', resolved_at = now(), applied_at = now(),
  payload = payload || jsonb_build_object('variantKey', '85g')
  where id = '1b015134-4f4b-407b-86a0-e3605b1c5c6d' and status = 'pending' and applied_at is null;
-- অফার দুটো worker-এর upsertOffer-এর মান ধরেই বসানো; পরের prices run-এ variant_key ধরে ঠিক অপশনে সিঙ্ক হবে।
-- পণ্য: Cetaphil Moisturizing Cream — 85g = 16b23211-f3c9-c643-aab4-d2bbeb43fa58, 550g = 19a728dc-ae08-48bd-357d-732a8fdb7feb; দোকান Lavishta (official)।
insert into offers (variant_id, seller_id, condition, region, price, old_price, in_stock, url, variant_key, source, published, checked_at) values
  ('16b23211-f3c9-c643-aab4-d2bbeb43fa58', '6887d281-d1a0-4249-8872-f20a1ddd13b1', 'official', null, 1350, 1690, false, 'https://lavishta.com/products/cetaphil-moisturizing-cream-dry-for-very-dry-sensitive-skin', '85g', 'site', true, now()),
  ('19a728dc-ae08-48bd-357d-732a8fdb7feb', '6887d281-d1a0-4249-8872-f20a1ddd13b1', 'official', null, 3650, 4570, false, 'https://lavishta.com/products/cetaphil-moisturizing-cream-dry-for-very-dry-sensitive-skin', '550g', 'site', true, now())
  on conflict (variant_id, seller_id, condition) do update set
    price = excluded.price, old_price = excluded.old_price, in_stock = excluded.in_stock, region = excluded.region,
    url = excluded.url, variant_key = excluded.variant_key, published = true, checked_at = excluded.checked_at;
insert into audit_log (action, detail) values ('review.approve', '{"kind":"match","seller":"Lavishta","guess":"Moisturizing Cream 85g","price":"1350","oldPrice":"1690","url":"https://lavishta.com/products/cetaphil-moisturizing-cream-dry-for-very-dry-sensitive-skin","variantKey":"85g","note":"পাতার color অপশনেই সাইজ; 550g (৳৩৬৫০)-ও হাতে বসানো; parser-এ সাইজ-লেখা color ভ্যালু রাখার ঠিক"}');
commit;
