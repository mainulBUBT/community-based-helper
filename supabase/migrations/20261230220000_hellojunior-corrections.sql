begin;

update sellers
set delivery = coalesce(delivery, '{}'::jsonb) || '{"dhaka":80,"outside":120,"returnDays":3,"returnApprovalRequired":true}'::jsonb
where website ilike '%hellojunior.com.bd%';

update offers o
set delivery_dhaka = 80,
    delivery_outside = 120,
    delivery_source = 'page',
    delivery_checked_at = now()
from sellers s
where o.seller_id = s.id
  and s.website ilike '%hellojunior.com.bd%';

update offers
set in_stock = false,
    checked_at = now()
where url = 'https://hellojunior.com.bd/product/aveeno-baby-daily-care-moisturizing-lotion-150ml-gentle-24-hour-moisture-for-newborn-sensitive-skin';

update offers
set published = false
where url in (
  'https://hellojunior.com.bd/product/sudocrem-antiseptic-healing-cream-60g-baby-skin-care-from-ireland',
  'https://hellojunior.com.bd/product/kodomo-baby-cream-100ml-gentle-moisturizing-cream-for-newborns',
  'https://hellojunior.com.bd/product/kodomo-baby-cream-50ml-gentle-moisturizing-cream-for-newborns'
);

commit;
