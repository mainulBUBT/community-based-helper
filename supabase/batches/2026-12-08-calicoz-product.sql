-- ২০২৬-১২-০৮: adidas CalicoZ — ২০২৬-এর নতুন লঞ্চ sneaker (India MRP ₹5,999)।
-- এখনো মাত্র ১ দোকানে (Culture Circle, সাইজ-ভেদে ৳৫,৭৫২–১৩,২৯৪, স্টকে) — নতুন-লঞ্চ ছাড়ে মালিকের অনুমতিতে (২০২৬-১২-০৮);
-- worker বাকি দোকান খুঁজে নেবে (discover)। দাম হাতে বসানো হয়নি — Culture Circle যোগের পর discover/prices বসাবে।
begin;

insert into products (slug, name, brand, category, release_year, popularity)
values ('adidas-calicoz', 'CalicoZ', 'Adidas', 'sneakers', 2026, 65)
on conflict (slug) do nothing;

insert into variants (product_id, label, position, official_price)
select p.id, 'Standard', 1, 6000
from products p
where p.slug = 'adidas-calicoz'
  and not exists (select 1 from variants v where v.product_id = p.id and v.label = 'Standard');

commit;
