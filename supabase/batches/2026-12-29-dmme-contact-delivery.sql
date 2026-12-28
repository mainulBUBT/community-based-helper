-- ২০২৬-১২-২৯: DM Me (dmme.com.bd) যোগাযোগ ও ডেলিভারি নীতি — ওদের about/shipping-policy/return-policy পাতা থেকে পড়া।
-- ফোন/WhatsApp: +880 1612-173679 · ইমেইল: help@dmme.com.bd (sellers টেবিলে ইমেইল কলাম নেই বলে রাখা হয়নি)
-- ডেলিভারি: ঢাকা ৳৯০ (১–২ দিন), বাইরে ৳১২০ (১–৪ দিন), ৳২৪৯৯-র ওপরে ফ্রি; ডেলিভারি চার্জ অনলাইনে আগে, পণ্যের দাম হাতে পেয়ে
-- রিটার্ন: ডেলিভারির দিনেই ফেরত (১ দিন), রিটার্ন শিপিং ৳৬০ ক্রেতা দেয়
begin;

update sellers set
  phone = '+8801612173679',
  whatsapp = 'https://wa.me/8801612173679',
  facebook = 'https://facebook.com/dmmebangladesh',
  area = 'Dhaka',
  delivery = jsonb_build_object(
    'dhaka', 90,
    'outside', 120,
    'minDays', 1,
    'maxDays', 4,
    'dhakaDays', jsonb_build_object('min', 1, 'max', 2),
    'outsideDays', jsonb_build_object('min', 1, 'max', 4),
    'cod', true,
    'returnDays', 1,
    'links', jsonb_build_array(
      jsonb_build_object('type', 'shipping', 'label', 'Shipping policy', 'url', 'https://dmme.com.bd/shipping-policy'),
      jsonb_build_object('type', 'return', 'label', 'Return policy', 'url', 'https://dmme.com.bd/return-policy'),
      jsonb_build_object('type', 'note', 'label', 'ফ্রি ডেলিভারি', 'text', '৳২৪৯৯-র ওপরে অর্ডারে ফ্রি ডেলিভারি; ডেলিভারি চার্জ অনলাইনে আগে, পণ্যের দাম হাতে পেয়ে দিতে হয়')
    )
  )
where website ilike '%dmme.com.bd%';

update offers set
  delivery_dhaka = 90,
  delivery_outside = 120,
  delivery_source = 'admin',
  delivery_checked_at = now()
where seller_id = (select id from sellers where website ilike '%dmme.com.bd%')
  and published;

commit;
