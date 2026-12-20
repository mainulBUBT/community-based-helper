-- সব দোকানের delivery নীতি একবার পড়ে মিলিয়ে দেখা (২১ ডিসেম্বর ২০২৬); শুধু যেখানে
-- দোকানের নিজের নীতিতে স্পষ্ট সংখ্যা আর আমাদের ডেটা আলাদা, সেগুলো ঠিক করা হচ্ছে।
-- BanglaShoppers (banglashoppers.com/delivery-return-policy): ঢাকা ৬০, বাইরে ১২০
update sellers set delivery = coalesce(delivery, '{}'::jsonb) || '{"dhaka":60,"outside":120,"source":"page"}'::jsonb
where website like '%banglashoppers.com%';
-- Barton (পণ্যের পাতায় লেখা): ঢাকা ৬০, বাইরে ১২০
update sellers set delivery = coalesce(delivery, '{}'::jsonb) || '{"dhaka":60,"outside":120,"source":"page"}'::jsonb
where website like '%bartonbangladesh.com%';
-- Dhaka Step (পণ্যের পাতায়): ঢাকা ৭০ (২৪–৪৮ ঘণ্টা), বাইরে ১২০ (৪৮–৭২ ঘণ্টা)
update sellers set delivery = coalesce(delivery, '{}'::jsonb) || '{"dhaka":70,"outside":120,"source":"page"}'::jsonb
where website like '%dhakastep.com%';
-- The Mall BD (themallbd.com/page/shipping-delivery): ঢাকা ৬০, বাইরে ৯৯
update sellers set delivery = coalesce(delivery, '{}'::jsonb) || '{"dhaka":60,"outside":99,"source":"page"}'::jsonb
where website like '%themallbd.com%';
-- Aromyeo (aromyeo.com/shipping): ঢাকা ৭০, বাইরে ১৩০ (৩০০০+ অর্ডারে ফ্রি)
update sellers set delivery = coalesce(delivery, '{}'::jsonb) || '{"dhaka":70,"outside":130,"source":"page"}'::jsonb
where website like '%aromyeo.com%';
