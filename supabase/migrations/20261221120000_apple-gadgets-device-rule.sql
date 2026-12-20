-- Apple Gadgets-এর delivery নীতি (applegadgetsbd.com/page/delivery-terms-and-conditions,
-- ২১ ডিসেম্বর ২০২৬ পড়া): accessory ঢাকায় ৬০, বাইরে ১৩০; device বাইরে ২২০ পর্যন্ত।
-- base আগে থেকেই ৬০/১৩০ (accessory), তাই device-এর rule যোগ করা হচ্ছে।
-- ঢাকায় device-এর চার্জ নীতিতে লেখা নেই, তাই অনুমান করা হয় না — rule-এ শুধু outside।
update sellers set delivery = jsonb_set(
  coalesce(delivery, '{}'::jsonb),
  '{rules}',
  coalesce(delivery->'rules', '[]'::jsonb) || '[{"if":{"deliveryClass":"device"},"outside":220}]'::jsonb
)
where website like '%applegadgetsbd.com%';
