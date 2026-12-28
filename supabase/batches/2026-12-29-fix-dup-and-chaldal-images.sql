-- 2026-12-29: Fix duplicate Realme 15 Pro 5G product and dead Chaldal image URLs on Dabbas Dates & Shefa'a Honey
-- Run against linked Supabase DB, then run rebuild (npm run build).

begin;

-- 1. Remove duplicate product `realme-realme-15-pro-5g` (all offers already live on `realme-15-pro-5g`,
--    which has the cleaner slug, name "15 Pro 5G", and includes Sumash Tech unofficial offer).
--    First copy over any offer rows missing on `realme-15-pro-5g` just in case.
insert into offers (variant_id, seller_id, condition, region, price, old_price, in_stock, url, title, brand, source, checked_at)
select keep_v.id, o.seller_id, o.condition, o.region, o.price, o.old_price, o.in_stock, o.url, o.title, o.brand, o.source, o.checked_at
from offers o
join variants dup_v on dup_v.id = o.variant_id
join products dup_p on dup_p.id = dup_v.product_id and dup_p.slug = 'realme-realme-15-pro-5g'
join products keep_p on keep_p.slug = 'realme-15-pro-5g'
join variants keep_v on keep_v.product_id = keep_p.id and keep_v.label = dup_v.label
on conflict (variant_id, seller_id, condition) do update set
  region = excluded.region,
  price = excluded.price,
  old_price = excluded.old_price,
  in_stock = excluded.in_stock,
  url = excluded.url,
  title = excluded.title,
  brand = excluded.brand,
  source = excluded.source,
  checked_at = excluded.checked_at
where excluded.checked_at > offers.checked_at;

delete from products where slug = 'realme-realme-15-pro-5g';

-- 2. Replace dead eggyolk.chaldal.com (502 / weserv timeout) image URLs with verified images.othoba.com URLs
update products
set images = array[
  'https://images.othoba.com/images/thumbs/1586973_premium-dabbas-dates-dabbas-khejur-500gm-soft-sweet-fresh-quality.jpeg',
  'https://images.othoba.com/images/thumbs/0727340_dabbas-dates-premium-1kg-loose.webp',
  'https://images.othoba.com/images/thumbs/1614157_dates-dabas-al-barakah-400gm.png'
]
where slug = 'dabbas-dates';

update products
set images = array[
  'https://images.othoba.com/images/thumbs/1574500_shefaa-natural-honey-500gdubai.png'
]
where slug = 'shefaa-natural-honey';

commit;
