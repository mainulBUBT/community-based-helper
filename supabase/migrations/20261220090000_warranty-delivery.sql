-- প্রতি-অফারের warranty/replacement আর দোকানের delivery কাঠামো
-- ভিত্তি: Vertech-এর data correction request (২০ ডিসেম্বর ২০২৬ যাচাই) —
-- ১) warranty দোকান+পণ্যের জোড়ার (offer) বৈশিষ্ট্য: একই Kemei KM-234 Startech-এ "01 Month",
--    Vertech-এ "No warranty" — তাই ক্যাটাগরি/পণ্য-লেভেলে রাখা যায় না।
-- ২) delivery দোকানে একটাই নীতি, কিন্তু পণ্যের শ্রেণি বদলালে চার্জ বদলায়
--    (Vertech: accessories ৳৬০/১৩০, device ৳২২০) — seller jsonb + ক্যাটাগরির শ্রেণি।

create type warranty_kind as enum ('brand', 'service', 'shop', 'no_warranty', 'unknown');

alter table offers
  add column if not exists warranty_kind warranty_kind not null default 'unknown',
  add column if not exists warranty_months int check (warranty_months > 0),
  add column if not exists replacement_days int check (replacement_days > 0),
  add column if not exists warranty_note text;

-- দোকানের delivery rule-এর সাথে পণ্য মেলানোর চাবি; null হলে rule না মিলে base চার্জ ধরা হয়
alter table categories
  add column if not exists delivery_class text
  check (delivery_class in ('device', 'accessory'));
update categories set delivery_class = 'device'
  where slug in ('mobile', 'laptop', 'tablet', 'desktop', 'watch', 'camera', 'graphics-card', 'router', 'electric-kettle', 'washing-machine', 'speaker');
update categories set delivery_class = 'accessory' where delivery_class is null;

-- ── Vertech-এর আসল delivery কাঠামো (vertech.com.bd/policies থেকে, যাচাইকৃত) ──
-- ডিবিতে sellers.id uuid; "vertech.com.bd" সাইটের generated alias — ওয়েবসাইট দিয়ে খুঁজে নিই
update sellers set delivery = jsonb_build_object(
  'dhaka', 220,
  'outside', 220,
  'cod', true,
  'minDays', 2,
  'maxDays', 3,
  'pickup', 0,
  'rules', jsonb_build_array(
    jsonb_build_object('if', jsonb_build_object('deliveryClass', 'device'), 'dhaka', 220, 'outside', 220),
    jsonb_build_object('if', jsonb_build_object('deliveryClass', 'accessory'), 'dhaka', 60, 'outside', 130)
  ),
  'links', jsonb_build_array(
    jsonb_build_object('type', 'return-policy', 'label', 'Return & Refund', 'url', 'https://www.vertech.com.bd/policies'),
    jsonb_build_object('type', 'warranty-policy', 'label', 'Warranty Policy', 'url', 'https://www.vertech.com.bd/policies'),
    jsonb_build_object('type', 'payment', 'label', 'অগ্রিম', 'text', 'iPad, MacBook ও laptop-এ পণ্যমূল্যের ১০% অগ্রিম; accessories ও trimmer-এ অগ্রিম নেই'),
    jsonb_build_object('type', 'shipping-notice', 'label', 'ভারী পণ্য', 'text', 'ভারী পণ্য ও অতিরিক্ত courier/COD charge অর্ডার নিশ্চিত করার সময় জানানো হবে')
  )
)
where website like '%vertech.com.bd%';

-- ── HP 255R G10: দুই listing আলাদা রাখা (Vertech-এর অনুরোধ) ──
-- দুটোই 16GB/512GB কনফিগ, তবু দোকানে আলাদা দাম-স্টকের আলাদা listing:
-- CT9L8AT → ৳77,500 out of stock; AD1U9ET → ৳79,999 in stock (দোকানের পাতা, যাচাইকৃত)।
-- Dordam-এর offers-এ (variant, seller, condition) unique, তাই AD1U9ET-এর জন্য নিজের variant।
update offers set price = 77500, in_stock = false, checked_at = now()
where seller_id = (select id from sellers where website like '%vertech.com.bd%') and url like '%ct9l8at%';

insert into variants (product_id, label, attributes, position)
select p.id, 'Ryzen 5 7535U 16GB / 512GB (AD1U9ET)', '{"cpu":"Ryzen 5 7535U","ram":"16GB","storage":"512GB"}'::jsonb, 3
from products p
where p.slug = 'hp-255r-g10'
  and not exists (select 1 from variants v where v.product_id = p.id and v.label like '%AD1U9ET%');

insert into offers (variant_id, seller_id, condition, price, in_stock, url, source, published, checked_at)
select v.id, s.id, 'official', 79999, true,
       'https://www.vertech.com.bd/products/hp-255r-g10-ryzen-5-7535u-16gb-ad1u9et-164', 'site', true, now()
from variants v
join sellers s on s.website like '%vertech.com.bd%'
where v.label like '%AD1U9ET%'
  and v.product_id = (select id from products where slug = 'hp-255r-g10')
  and not exists (
    select 1 from offers o
    where o.variant_id = v.id and o.seller_id = s.id and o.condition = 'official'
  );

-- ── Vertech-এর অফারে দোকানের ঘোষিত warranty (তাদের পণ্য-পাতার লেখা অক্ষরে) ──
-- Xiaomi Pad 8 (Samsung/Xiaomi tablet শ্রেণি): 7 Days Replacement + 1 Year Service
update offers set
  replacement_days = 7, warranty_kind = 'service', warranty_months = 12,
  warranty_note = '7 Days Replacement Warranty + 1 Year Service Warranty'
where seller_id = (select id from sellers where website like '%vertech.com.bd%') and url like '%xiaomi-pad-8%';

-- HP 255R (Windows laptop): 1 Year Parts + 2 Years Service
update offers set
  warranty_kind = 'service', warranty_months = 12,
  warranty_note = '1 Year Parts Warranty + 2 Years Service Warranty'
where seller_id = (select id from sellers where website like '%vertech.com.bd%') and url like '%255r%';
