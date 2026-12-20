-- চার্জ রেঞ্জ আর ওজনভিত্তিক নোট (২১ ডিসেম্বর ২০২৬, দুই দোকানের নিজের নীতি পড়ে)।
-- Mobile Buzz BD (mobilebuzzbd.com/shipping-policy): ঢাকায় ১০০–১১০, বাইরে ছোট পার্সেল ১২০;
--   ১ কেজির বেশি হলে বাইরে ২০০ পর্যন্ত।
update sellers set delivery = coalesce(delivery, '{}'::jsonb) || '{
  "dhaka":100,"dhakaMax":110,
  "links":[{"type":"shipping-notice","label":"ভারী পণ্য","text":"১ কেজির বেশি পার্সেলে ঢাকার বাইরে ২০০ টাকা পর্যন্ত; দামি পণ্যের চার্জ পণ্যের পাশে দেখানো হয়"}]
}'::jsonb
where website like '%mobilebuzzbd.com%';

-- Kry International (kryinternational.com/pages/delivery-policy): ফোন/ট্যাব ১২০/১২০;
--   গ্যাজেট ও accessories ঢাকা ৮০–১০০, বাইরে ১২০; হোম অ্যাপ্লায়েন্স ওজনভিত্তিক, সর্বোচ্চ ২০০০।
update sellers set delivery = coalesce(delivery, '{}'::jsonb) || jsonb_build_object(
  'rules', '[{"if":{"deliveryClass":"accessory"},"label":"গ্যাজেট ও এক্সেসরি","dhaka":80,"dhakaMax":100,"outside":120}]'::jsonb,
  'links', '[{"type":"shipping-notice","label":"হোম অ্যাপ্লায়েন্স","text":"ওজন ও আকার অনুযায়ী চার্জ, সর্বোচ্চ ৳২০০০"}]'::jsonb
)
where website like '%kryinternational.com%';
