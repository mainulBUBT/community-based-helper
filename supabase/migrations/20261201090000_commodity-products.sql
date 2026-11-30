-- কমোডিটি পণ্য: ব্র্যান্ড আলাদা হলেও একই জাতের পণ্য (খেজুরের পাটালি গুড়, সুন্দরবনের মধু) এক পাতায়।
-- প্রতিটা অফারে দোকানের নিজের শিরোনাম থাকে, তাই ভিন্ন ব্র্যান্ডের দাম গুলিয়ে যায় না।

alter table products add column if not exists commodity boolean not null default false;
alter table offers add column if not exists title text;
-- কোন ব্র্যান্ডের প্যাকেট সেই অফারে বিক্রি হচ্ছে (কমোডিটি পণ্যের দোকান-তালিকায় লেবেল)
alter table offers add column if not exists brand text;

-- কমোডিটি পণ্যে ১টা স্টকসহ দোকানই যথেষ্ট; বাকি সব পণ্যে আগের মতো ২টা
drop function if exists weak_products();
create function weak_products()
returns table (slug text, name text, category text, release_year int, in_stock int, sellers int, last_checked timestamptz, views bigint, needed int)
language sql stable security definer set search_path = public as $$
  with o as (
    select v.product_id,
      count(distinct f.seller_id) filter (where f.published and f.price > 0 and f.in_stock is not false) as in_stock,
      count(distinct f.seller_id) filter (where f.published and f.price > 0) as sellers,
      max(f.checked_at) as last_checked
    from variants v left join offers f on f.variant_id = v.id
    group by v.product_id
  ), pv as (
    select substring(path from '^(?:/en)?/product/([^/?]+)') as slug, count(*) as views
    from page_views where source = 'page' and created_at > now() - interval '30 days' and path ~ '^(/en)?/product/'
    group by 1
  )
  select p.slug, p.brand || ' ' || p.name, p.category, p.release_year,
    coalesce(o.in_stock, 0)::int, coalesce(o.sellers, 0)::int, o.last_checked, coalesce(pv.views, 0),
    case when p.commodity then 1 else 2 end
  from products p left join o on o.product_id = p.id left join pv on pv.slug = p.slug
  where p.active and (
    coalesce(o.in_stock, 0) < case when p.commodity then 1 else 2 end
    or o.last_checked < now() - interval '7 days'
    or coalesce(pv.views, 0) = 0
  )
  order by coalesce(o.in_stock, 0), coalesce(pv.views, 0), p.release_year nulls first
  limit 150;
$$;

revoke execute on function weak_products() from public, anon, authenticated;
grant execute on function weak_products() to service_role;
