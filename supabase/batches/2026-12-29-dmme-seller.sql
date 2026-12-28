-- ২০২৬-১২-২৯: dmme.com.bd ("DM Me") — স্কিনকেয়ার/বিউটি দোকান; ৫৪৬ পণ্যের মধ্যে আমাদের ক্যাটালগের সাথে এক-এক মিল ২৩টা।
-- দাম/স্টক JSON-LD থেকে ২৯ ডিসেম্বর পড়া; বাকি পণ্য আমাদের ক্যাটালগে নেই বলে ওদের থেকে আসেনি।
-- পরে prices জব দাম হালনাগাদ রাখে (dmme robots.txt ক্রলে অনুমতি দেয়, LOCAL_HOSTS-এ নেই বলে GitHub-এর run-এই পড়বে)।
begin;

insert into sellers (name, kind, website, verified)
select 'DM Me', 'website', 'https://dmme.com.bd/', false
where not exists (select 1 from sellers where website ilike '%dmme.com.bd%');

insert into offers (variant_id, seller_id, condition, price, in_stock, url, source, published, checked_at)
select v.id, s.id, 'official', x.price, x.in_stock, x.url, 'site', true, now()
from (values
  ('livon-hair-serum-100ml', '100ml', 470, true, 'https://dmme.com.bd/product/livon-hair-serum-100ml'),
  ('beauty-of-joseon-revive-eye-serum', '30ml', 1750, true, 'https://dmme.com.bd/product/beauty-of-joseon-revive-eye-serum-30ml'),
  ('cosrx-salicylic-acid-daily-gentle-cleanser-150ml', '150ml', 1150, true, 'https://dmme.com.bd/product/cosrx-salicylic-acid-daily-gentle-cleanser-150ml'),
  ('dot-key-watermelon-cooling-sunscreen-spf50-pa-80g', '80g', 850, true, 'https://dmme.com.bd/product/dot-key-watermelon-cooling-sunscreen-80g'),
  ('dot-key-10-vitamin-c-e-5-niacinamide-serum-30ml', '30ml', 1090, true, 'https://dmme.com.bd/product/dot-key-10-vitamin-c-e-face-serum-30ml'),
  ('wishcare-ceramide-tinted-lip-balm-spf-50', '5g', 590, true, 'https://dmme.com.bd/product/wishcare-tinted-ceramide-lip-balm-5g'),
  ('isntree-hyaluronic-acid-watery-sun-gel', '50ml', 1390, true, 'https://dmme.com.bd/product/isntree-hyaluronic-acid-watery-sun-gel-50ml'),
  ('wishcare-ceramide-lip-balm-spf-50', '5g', 490, true, 'https://dmme.com.bd/product/wishcare-natural-ceramide-lip-balm-5g'),
  ('cetaphil-moisturizing-lotion', '100ml', 1170, true, 'https://dmme.com.bd/product/cetaphil-moisturising-lotion-100ml'),
  ('cerave-moisturizing-cream-56ml', '56ml', 1290, true, 'https://dmme.com.bd/product/cerave-moisturizing-cream-for-normal-to-dry-skin-56ml'),
  ('deconstruct-oil-free-moisturizer-50g', '50g', 820, true, 'https://dmme.com.bd/product/deconstruct-oil-free-moisturizer-50g'),
  ('beauty-of-joseon-relief-sun-rice-probiotics-spf50-pa-50ml', '50ml', 1395, true, 'https://dmme.com.bd/product/beauty-of-joseon-relief-sun-rice-probiotics-50ml'),
  ('beauty-of-joseon-ground-rice-and-honey-glow-mask', '150ml', 1890, true, 'https://dmme.com.bd/product/beauty-of-joseon-ground-rice-and-honey-glow-mask-150ml'),
  ('cosrx-low-ph-good-morning-gel-cleanser-50ml', '50ml', 590, true, 'https://dmme.com.bd/product/cosrx-low-ph-good-morning-gel-cleanser-50ml'),
  ('anua-niacinamide-10-txa-4-dark-spot-correcting-serum-30ml', '30ml', 1890, true, 'https://dmme.com.bd/product/anua-niacinamide-10-txa-4-serum30ml'),
  ('isntree-hyaluronic-acid-watery-sun-gel', '10ml', 380, true, 'https://dmme.com.bd/product/isntree-hyaluronic-acid-watery-sun-gel-10ml'),
  ('the-derma-co-10-niacinamide-face-serum-for-acne-marks-30ml', '30ml', 930, true, 'https://dmme.com.bd/product/the-derma-co-10-niacinamide-serum-30ml'),
  ('laneige-lip-sleeping-mask-berry', '3g', 390, true, 'https://dmme.com.bd/product/laneige-lip-sleeping-mask-berry-3g'),
  ('medicube-collagen-night-wrapping-mask', '75ml', 1790, true, 'https://dmme.com.bd/product/medicube-collagen-night-wrapping-mask-75ml'),
  ('cosrx-low-ph-good-morning-gel-cleanser-150ml', '150ml', 1090, true, 'https://dmme.com.bd/product/cosrx-low-ph-good-morning-gel-cleanser-150ml'),
  ('torriden-dive-in-low-molecule-hyaluronic-acid-serum-50ml', '50ml', 1790, true, 'https://dmme.com.bd/product/torriden-dive-in-low-molecule-hyaluronic-acid-serum-50ml'),
  ('skin1004-madagascar-centella-tea-trica-relief-ampoule', '30ml', 870, true, 'https://dmme.com.bd/product/skin1004-madagascar-centella-tea-trica-relief-ampoule-30ml'),
  ('skin1004-madagascar-centella-probio-cica-intensive-ampoule', '30ml', 890, true, 'https://dmme.com.bd/product/skin1004-centella-madagascar-probio-cica-intensive-ampoule-serum-30ml')
) as x(slug, label, price, in_stock, url)
join products p on p.slug = x.slug and p.active
join variants v on v.product_id = p.id and v.label = x.label
join sellers s on s.website ilike '%dmme.com.bd%'
where not exists (select 1 from offers o where o.url = x.url);

commit;