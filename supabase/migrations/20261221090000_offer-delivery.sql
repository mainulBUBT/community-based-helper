-- প্রতি-অফারে যাচাই করা ডেলিভারি চার্জ আর warranty-র উৎস/যাচাইয়ের সময়
-- দোকান+পণ্যের জোড়ায় চার্জ বদলায় (ক্যামেরা/মোবাইল/দামি পণ্য), তাই দোকানের এক নীতিতে সব ধরা যায় না
alter table offers
  add column if not exists delivery_dhaka int check (delivery_dhaka is null or delivery_dhaka >= 0),
  add column if not exists delivery_outside int check (delivery_outside is null or delivery_outside >= 0),
  add column if not exists delivery_source text check (delivery_source in ('page', 'ai', 'admin')),
  add column if not exists delivery_checked_at timestamptz,
  add column if not exists warranty_source text check (warranty_source in ('page', 'ai', 'admin')),
  add column if not exists warranty_checked_at timestamptz;
