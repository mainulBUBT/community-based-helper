-- দুই দোকানের delivery নীতি পড়া (২১ ডিসেম্বর ২০২৬):
-- Kry International (kryinternational.com/pages/delivery-policy): pickup ফ্রি; ফোন/ট্যাবলেট
--   ঢাকা ও বাইরে ১২০; গ্যাজেট/accessories ঢাকা ৮০–১০০, বাইরে ১২০। base ১২০ আগেই ঠিক ছিল।
-- Mobile Buzz BD (mobilebuzzbd.com/shipping-policy): ঢাকায় ১০০–১১০ (রেঞ্জ, উপরের মান),
--   বাইরে ছোট পার্সেল ১২০ (১ কেজির বেশি হলে ২০০); ঢাকা ১–৩ দিন, বাইরে ৩–৭ দিন; pickup ফ্রি; COD আছে।
--   পণ্যের JSON-LD-তে সব জায়গায় ১৫০ ছিল, কিন্তু দোকানের নিজের নীতিতে ১০০–১১০ / ১২০।
update sellers set delivery = coalesce(delivery, '{}'::jsonb) || '{"pickup":0,"source":"page"}'::jsonb
where website like '%kryinternational.com%';

update sellers set delivery = coalesce(delivery, '{}'::jsonb) || '{
  "dhaka":110,"outside":120,
  "dhakaDays":{"min":1,"max":3},"outsideDays":{"min":3,"max":7},
  "pickup":0,"cod":true,"source":"page"
}'::jsonb
where website like '%mobilebuzzbd.com%';
