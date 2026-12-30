-- ২০২৬-১২-২৯: Hello Junior দোকানের যোগাযোগ ও ডেলিভারি তথ্য (সাইটের Delivery Information, Refund/Return, Payment Methods পাতা থেকে)।
-- sellers-এ email কলাম নতুন করে যোগ করা হলো (দোকানের ইমেইল রাখার জন্য); UI-তে দেখানোর কাজ পরে।
alter table public.sellers add column if not exists email text;

update public.sellers
set
  phone = '01730589982',
  whatsapp = '+8801886960921',
  facebook = 'https://www.facebook.com/hellojuniorxyz',
  area = 'Hazaribagh, Dhaka',
  address = 'Dhaka Tannery Circle, Hazaribagh, Dhaka 1209',
  email = 'info@hellojunior.com.bd',
  delivery = '{
    "dhaka": 80,
    "outside": 120,
    "cod": true,
    "dhakaDays": { "min": 1, "max": 3 },
    "outsideDays": { "min": 2, "max": 5 },
    "returnDays": 3,
    "returnApprovalRequired": true,
    "source": "page",
    "checkedAt": "2026-12-29T00:00:00Z",
    "links": [
      { "type": "shipping-policy", "label": "Delivery Information", "url": "https://hellojunior.com.bd/page/delivery-information" },
      { "type": "return-policy", "label": "Refund, Return & Exchange Policy", "url": "https://hellojunior.com.bd/page/refund-return-exchange-policy" },
      { "type": "payment", "label": "Payment Methods", "url": "https://hellojunior.com.bd/page/payment-methods" },
      { "type": "shipping-notice", "label": "Express Delivery", "text": "Express same-day delivery in selected areas of Dhaka: BDT 120" },
      { "type": "payment", "label": "Support Email", "text": "hellojunior.xyz@gmail.com · admin@hellojunior.com.bd" }
    ]
  }'::jsonb
where website ilike '%hellojunior.com.bd%';
