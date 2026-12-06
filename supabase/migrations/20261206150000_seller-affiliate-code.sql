-- দোকানভেদে affiliate/রেফারেল কোড (অ্যাডমিন → বিক্রেতা ফর্মে)। খালি থাকলে ওই দোকানের লিংক আগের মতোই থাকে।
alter table public.sellers add column if not exists affiliate_code text;

alter table public.sellers add constraint sellers_affiliate_code_len
  check (affiliate_code is null or char_length(affiliate_code) between 1 and 80);
