-- Kemei KM-234: দোকানের পণ্য-পাতা পড়ে warranty ঠিক করা (২১ ডিসেম্বর ২০২৬)
-- Startech পাতায় "01 Month Warranty" — ব্র্যান্ড ওয়ারেন্টি নয়, বাক্স ও এক্সেসরিসহ Startech-এর মাধ্যমে দাবি করতে হয়।
-- Vertech "No Warranty" (আগের parser "EMI Up to 36 months" ধরে ভুল করে ৩৬ মাস বসিয়েছিল)।
-- Shaver Shop "6 Months Motor service warranty"; Salextra "Seller warranty — 1 Year Motor Warranty" (12 Months Service Warranty);
-- Shei Tech শুধু "Warranty: 7 Days"। Apple Gadgets আর Gadget Breeze-এর পাতায় পণ্যের নিজের warranty লেখা নেই, তাই unknown রাখা হলো।

update offers set
  warranty_kind = 'shop',
  warranty_months = 1,
  replacement_days = null,
  warranty_note = '01 Month Warranty (For Warranty must claim with box and accessories)',
  warranty_source = 'admin',
  warranty_checked_at = now()
where variant_id in (
  select v.id from variants v join products p on p.id = v.product_id
  where p.slug = 'kemei-km-234-hair-trimmer'
)
and seller_id = (select id from sellers where website like '%startech.com.bd%')
and url like '%kemei-km-234%';

update offers set
  warranty_kind = 'no_warranty',
  warranty_months = null,
  replacement_days = null,
  warranty_note = 'No Warranty',
  warranty_source = 'admin',
  warranty_checked_at = now()
where variant_id in (
  select v.id from variants v join products p on p.id = v.product_id
  where p.slug = 'kemei-km-234-hair-trimmer'
)
and seller_id = (select id from sellers where website like '%vertech.com.bd%')
and url like '%kemei-km-234%';

update offers set
  warranty_kind = 'service',
  warranty_months = 6,
  replacement_days = null,
  warranty_note = '6 Months Motor service warranty',
  warranty_source = 'admin',
  warranty_checked_at = now()
where variant_id in (
  select v.id from variants v join products p on p.id = v.product_id
  where p.slug = 'kemei-km-234-hair-trimmer'
)
and seller_id = (select id from sellers where website like '%shavershop.com.bd%')
and url like '%kemei-km-234%';

update offers set
  warranty_kind = 'shop',
  warranty_months = 12,
  replacement_days = null,
  warranty_note = 'Seller warranty: 1 Year Motor Warranty (12 Months Service Warranty)',
  warranty_source = 'admin',
  warranty_checked_at = now()
where variant_id in (
  select v.id from variants v join products p on p.id = v.product_id
  where p.slug = 'kemei-km-234-hair-trimmer'
)
and seller_id = (select id from sellers where website like '%salextra.com.bd%')
and url like '%kemei-km-234%';

update offers set
  warranty_kind = 'shop',
  warranty_months = null,
  replacement_days = null,
  warranty_note = 'Warranty: 7 Days',
  warranty_source = 'admin',
  warranty_checked_at = now()
where variant_id in (
  select v.id from variants v join products p on p.id = v.product_id
  where p.slug = 'kemei-km-234-hair-trimmer'
)
and seller_id = (select id from sellers where website like '%sheitech.com.bd%')
and url like '%kemei-km-234%';
