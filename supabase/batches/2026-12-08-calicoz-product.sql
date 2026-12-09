-- ২০২৬-১২-০৮: adidas CalicoZ — ২০২৬-এর নতুন লঞ্চ sneaker (India MRP ₹5,999)।
-- এখনো মাত্র ১ দোকানে (Culture Circle, সাইজ-ভেদে ৳৫,৭৫২–১৩,২৯৪, স্টকে) — নতুন-লঞ্চ ছাড়ে মালিকের অনুমতিতে (২০২৬-১২-০৮);
-- worker বাকি দোকান খুঁজে নেবে (discover)। দাম হাতে বসানো হয়নি — Culture Circle যোগের পর discover/prices বসাবে।
begin;

insert into products (slug, name, brand, category, release_year, popularity)
values ('adidas-calicoz', 'CalicoZ', 'Adidas', 'sneakers', 2026, 65)
on conflict (slug) do nothing;

update products set
  images = array['https://culture-circle.gumlet.io/productsimages/product/859019/7178055.jpg'],
  specs = '[{"group":"Details","items":[{"label":"Type","value":"Lifestyle sneakers (womens)"},{"label":"Closure","value":"Lace-up"},{"label":"Colourway","value":"Light Bone / Warm Sandstone / Collegiate Green / Bright Orange"},{"label":"Design","value":"adidas CalicoZ, first released 2026"}]}]'::jsonb,
  specs_source = 'https://www.culture-circle.com/bd/products/adidas-calicoz-sneakers-light-bone-warm-sandstone-collegiate-green-bright-orange-wmns'
where slug = 'adidas-calicoz';

insert into variants (product_id, label, position, official_price)
select p.id, 'Standard', 1, 6000
from products p
where p.slug = 'adidas-calicoz'
  and not exists (select 1 from variants v where v.product_id = p.id and v.label = 'Standard');

commit;
