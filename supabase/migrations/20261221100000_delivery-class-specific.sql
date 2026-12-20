-- delivery rule-এর শ্রেণি আরও নির্দিষ্ট করা:
-- ১) আগে শুধু categories.delivery_class ছিল; মিশ্র ক্যাটাগরির একক পণ্যের জন্য
--    এখন products.delivery_class override (NULL হলে ক্যাটাগরির শ্রেণি ধরা হয়)।
alter table products
  add column if not exists delivery_class text
  check (delivery_class in ('device', 'accessory'));

-- ২) Vertech-এর নীতিতে (accessories ও trimmer ৳৬০/১৩০, devices ৳২২০) audio-র speaker
--    আর smartwatch accessory — আগে device ধরা ছিল, তাই ৳২২০ দেখাত।
update categories set delivery_class = 'accessory' where slug in ('speaker', 'watch');
