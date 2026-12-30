-- ২০২৬-১২-২৯: hellojunior.com.bd ("Hello Junior") — বেবি/কিডস দোকান; ৩,১৪৩ পণ্যের মধ্যে ১০টি পাতা যাচাই।
-- Kodomo 50/100-এর g/ml পার্থক্য আর Sudocrem 60g-এর Baby Care Cream লেবেল—প্যাকেজিং মেলানো বাকি; তিনটি অফার unpublished রাখা হয়।
-- robots.txt ক্রলে অনুমতি দেয়, JSON-LD দাম/স্টক পড়া যায়; পরে prices জব দাম হালনাগাদ রাখবে।
begin;

insert into sellers (name, kind, website, verified)
select 'Hello Junior', 'website', 'https://hellojunior.com.bd/', false
where not exists (select 1 from sellers where website ilike '%hellojunior.com.bd%');

insert into offers (variant_id, seller_id, condition, price, in_stock, url, source, published, checked_at, delivery_dhaka, delivery_outside, delivery_source, delivery_checked_at)
select v.id, s.id, 'official', x.price, x.in_stock, x.url, 'site', x.published, now(), 80, 120, 'page', now()
from (values
  ('aveeno-baby-daily-care-moisturising-lotion', '150ml', 1250, false, true, 'https://hellojunior.com.bd/product/aveeno-baby-daily-care-moisturizing-lotion-150ml-gentle-24-hour-moisture-for-newborn-sensitive-skin'),
  ('sudocrem-antiseptic-healing-cream', '125g', 980, true, true, 'https://hellojunior.com.bd/product/sudocrem-antiseptic-healing-cream-125g-baby-skin-care-from-bulgaria'),
  ('sudocrem-antiseptic-healing-cream', '60g', 525, false, false, 'https://hellojunior.com.bd/product/sudocrem-antiseptic-healing-cream-60g-baby-skin-care-from-ireland'),
  ('sebamed-baby-cream-extra-soft', '200ml', 2000, true, true, 'https://hellojunior.com.bd/product/sebamed-baby-cream-extra-soft-with-panthenol-200ml-hellojunior'),
  ('sebamed-baby-cream-extra-soft', '50ml', 790, false, true, 'https://hellojunior.com.bd/product/sebamed-extra-soft-baby-cream-50ml-with-panthenol-gentle-baby-skin-care-from-1-month'),
  ('cerave-baby-moisturizing-lotion', '473ml', 2450, false, true, 'https://hellojunior.com.bd/product/cerave-baby-moisturizing-lotion-473ml-gentle-baby-lotion-with-ceramides-vitamin-e-made-in-usa'),
  ('cetaphil-baby-daily-lotion', '400ml', 2500, true, true, 'https://hellojunior.com.bd/product/cetaphil-baby-daily-lotion-400ml-hellojunior'),
  ('vaseline-original-petroleum-jelly', '100ml', 370, true, true, 'https://hellojunior.com.bd/product/vaseline-blueseal-pure-petroleum-jelly-original-100ml-hellojunior'),
  ('kodomo-pink-hanabaki-baby-cream', '100g', 1080, true, false, 'https://hellojunior.com.bd/product/kodomo-baby-cream-100ml-gentle-moisturizing-cream-for-newborns'),
  ('kodomo-pink-hanabaki-baby-cream', '50g', 790, true, false, 'https://hellojunior.com.bd/product/kodomo-baby-cream-50ml-gentle-moisturizing-cream-for-newborns')
) as x(slug, label, price, in_stock, published, url)
join products p on p.slug = x.slug and p.active
join variants v on v.product_id = p.id and v.label = x.label
join sellers s on s.website ilike '%hellojunior.com.bd%'
where not exists (select 1 from offers o where o.url = x.url);

commit;
