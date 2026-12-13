-- Infinix XPad 20: Dazzle-র পাতায় দাম শুধু 4/128GB ভার্সনে (৳19,990, পুরনো ৳24,990);
-- 6/128, 8/128, 8/256-এর retailUnitSale 0। 4/128GB শুধু Dazzle-ই বেচে — মালিকের নিয়ম ১৩
-- (১ দোকানের ভার্সন বাদ) অনুযায়ী বাতিল; অন্য দোকানে 4/128 এলে discover আবার আনবে।
update review_queue set status = 'rejected', resolved_at = now(),
  payload = payload || jsonb_build_object(
    'resolveNote', '৪/১২৮GB ভার্সন শুধু Dazzle-এ (বাকি দোকানের পাতায় ৬/১২৮ বা ৮/২৫৬, ৪/১২৮ নেই) — নিয়ম ১৩: ১ দোকানের ভার্সন বাদ; ৬/১২৮GB ক্যাটালগে আগেই আছে (Mobile Buzz ৳18,999, G&G ৳19,999, Sumash ৳19,999)'
  )
where id = 'a7f62ee5-5823-434e-88f1-1d210f1d2529' and status = 'pending' and applied_at is null;
