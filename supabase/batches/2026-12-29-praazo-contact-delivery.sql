-- ২০২৬-১২-২৯: Praazo (praazo.com) যোগাযোগ ও ডেলিভারি নীতি — ওদের contact-us/delivery-return/warranty-policy/about-us পাতা থেকে পড়া।
-- ফোন: +880 1747-550180 (প্রধান কার্যালয়), +880 1306-529257 (শাখা) · ইমেইল: support@praazo.com, praazo.offical@gmail.com
-- ডেলিভারি: ফ্ল্যাট ৳১০০ সারা দেশে (ঢাকা/বাইরে একই), ঢাকা ১–৩ কর্মদিবস, বাইরে ৩–৫ কর্মদিবস, ৩টার বেশি পণ্যে ফ্রি; COD সারা দেশে (কুরিয়ারকে টাকা দিয়ে তবেই পার্সেল খুলতে হয়)
-- রিটার্ন: পণ্য পাওয়ার ২৪–৭২ ঘণ্টার মধ্যে জানাতে হয় (অব্যবহৃত, বাক্স-ট্যাগ-সিরিয়াল অক্ষত; আনবক্সিং ভিডিও ভালো); রিপ্লেসমেন্ট ফ্রি, স্টক না থাকলে ৭ কর্মদিবসে রিফান্ড; ওদের দোষে হলে ফেরত শিপিং ওদেরই
begin;

update sellers set
  phone = '+8801747550180',
  facebook = 'https://facebook.com/Praazocom',
  area = 'Bogura',
  address = 'Seujgari, Bogura Sadar, Bogura (শাখা: Motijheel, Dhaka-1000)',
  email = 'support@praazo.com',
  delivery = jsonb_build_object(
    'dhaka', 100,
    'outside', 100,
    'minDays', 1,
    'maxDays', 5,
    'dhakaDays', jsonb_build_object('min', 1, 'max', 3),
    'outsideDays', jsonb_build_object('min', 3, 'max', 5),
    'cod', true,
    'returnDays', 3,
    'source', 'page',
    'checkedAt', '2026-12-29T00:00:00+06',
    'links', jsonb_build_array(
      jsonb_build_object('type', 'shipping', 'label', 'Delivery & Return Policy', 'url', 'https://praazo.com/delivery-return/'),
      jsonb_build_object('type', 'return', 'label', 'Warranty Policy', 'url', 'https://praazo.com/warranty-policy/'),
      jsonb_build_object('type', 'note', 'label', 'ফ্রি ডেলিভারি', 'text', '৩টার বেশি পণ্য একসাথে অর্ডারে ডেলিভারি ফ্রি; নইলে সারা দেশে ফ্ল্যাট ৳১০০'),
      jsonb_build_object('type', 'note', 'label', 'ক্যাশ অন ডেলিভারি', 'text', 'সারা দেশে COD — কুরিয়ারকে টাকা দিয়ে তবেই পার্সেল খুলতে হয়'),
      jsonb_build_object('type', 'note', 'label', 'রিটার্ন নিয়ম', 'text', 'ক্ষতিগ্রস্ত/ভুল/অসম্পূর্ণ পণ্য ২৪–৭২ ঘণ্টার মধ্যে জানাতে হয়; অব্যবহৃত পণ্য বাক্স-ট্যাগসহ ফেরত; রিপ্লেসমেন্ট ফ্রি, স্টক না থাকলে ৭ কর্মদিবসে রিফান্ড'),
      jsonb_build_object('type', 'note', 'label', 'যোগাযোগ', 'text', 'শাখার ফোন +880 1306-529257 · praazo.offical@gmail.com · Messenger m.me/727429223783652')
    )
  )
where website ilike '%praazo.com%';

update offers set
  delivery_dhaka = 100,
  delivery_outside = 100,
  delivery_source = 'admin',
  delivery_checked_at = now()
where seller_id = (select id from sellers where website ilike '%praazo.com%')
  and published;

commit;
