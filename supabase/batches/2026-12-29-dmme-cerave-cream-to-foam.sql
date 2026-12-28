-- ২০২৬-১২-২৯: DM Me (dmme.com.bd) যোগের সময় বাদ পড়েছিল — ম্যাচার ওদের "Hydrating Cream-to-Foam Cleanser 236ml"
-- ভুল করে "Hydrating Cleanser"-এ মেলাইয়েছিল; ক্যাটালগে আসল পণ্যটাই আছে [87ml, 236ml]।
-- দাম/স্টক JSON-LD থেকে ২৯ ডিসেম্বর পড়া (স্টক-আউট); পরে prices জব হালনাগাদ রাখে।
insert into offers (variant_id, seller_id, condition, price, in_stock, url, source, published, checked_at)
select v.id, s.id, 'official', 2070, false, 'https://dmme.com.bd/product/cerave-hydrating-cream-to-foam-cleanser-236ml', 'site', true, now()
from products p
join variants v on v.product_id = p.id and v.label = '236ml'
join sellers s on s.website ilike '%dmme.com.bd%'
where p.slug = 'cerave-hydrating-cream-to-foam-cleanser' and p.active
  and not exists (select 1 from offers o where o.url = 'https://dmme.com.bd/product/cerave-hydrating-cream-to-foam-cleanser-236ml');
