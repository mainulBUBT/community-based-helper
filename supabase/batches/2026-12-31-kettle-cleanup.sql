-- ২০২৬-১২-৩১: কেটলি ক্যাটাগরি ছাঁটাই (মালিকের নির্দেশ)।
-- ১ দোকানে আটকে থাকা ১১টা কেটলি লুকানো (active=false) — bake থেকে বাদ যায়, REST-ও বন্ধ; চাইলে active=true করে ফেরানো যায়।
-- ২ দোকানের ৬টা থাকলো: Philips HD9303, Panasonic NC-K301, Sharp EX-JX17-W3, Walton WK-LJSS120N, Gazi GB-P-1821P, Gazi GB-SW-1813।
begin;

with sellers_per_product as (
  select p.id, count(distinct o.seller_id) as sellers
  from products p
  left join variants v on v.product_id = p.id
  left join offers o on o.variant_id = v.id and o.published
  where (p.category ilike '%kettle%' or p.name ilike '%kettle%') and p.active is not false
  group by p.id
)
update products p
set active = false
from sellers_per_product sp
where p.id = sp.id and sp.sellers < 2;

insert into audit_log (action, detail)
values ('product.update', '{
  "reason": "কেটলি ছাঁটাই: ১ দোকানের ১১টা লুকানো, ২ দোকানের ৬টা রাখা (মালিকের নির্দেশ)",
  "hidden": [
    "gazi-gazi-gb-p0822-0-8l-electric-kettle",
    "gazi-gazi-gb-pw-1826-g-1-8l-electric-kettle",
    "gazi-gazi-gb-pw-1826-o-1-8l-electric-kettle",
    "miyako-mjk-180-ssb-1-8l-electric-jug-kettle",
    "miyako-mjk-bst-15-1-5l-automatic-electric-kettle",
    "miyako-mk-47nc-4-7l-automatic-electric-jug-kettle",
    "vision-vis-ek-008-1-5l-electric-kettle",
    "vision-vis-ek-020-1l-smart-glass-electric-kettle",
    "vision-vsn-2017-2l-electric-kettle",
    "walton-wk-jumbo-5l-electric-kettle",
    "walton-wk-ljss150n-electric-kettle"
  ]
}'::jsonb);

commit;
