-- সার্চের সারি (`?q=` থাকা পথ) ৩০ দিন পর নিজে থেকে মুছে যায়; বাকি ভিজিট আগের মতো ৯০ দিন।
-- অ্যাডমিন → ট্র্যাকিং-এ শেষ ৩০ দিনের সব সার্চ দেখা যায়, তাই এর বেশি রাখার দরকার নেই।

create or replace function guard_page_view() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  ip text;
  agent text;
  today int;
begin
  if not public.proxy_ok() then
    return null;
  end if;
  ip := public.client_ip();
  agent := coalesce(public.request_header('user-agent'), '');
  new.created_at := now();
  new.country := upper(coalesce(public.request_header('cf-ipcountry'), ''));
  if new.country !~ '^[A-Z]{2}$' or new.country in ('XX', 'T1') then
    new.country := null;
  end if;
  new.device := case
    when agent = '' then null
    when agent ~* 'ipad|tablet' then 'tablet'
    when agent ~* 'mobi|android|iphone' then 'mobile'
    else 'desktop'
  end;
  if ip is not null and public.take_hit('views:ip', ip, interval '1 hour') > 300 then
    return null;
  end if;
  today := public.take_hit('views:day', 'all', interval '1 day');
  if today = 1 then
    delete from public.page_views where created_at < now() - interval '90 days';
    delete from public.page_views where path like '%/search/%q=%' and created_at < now() - interval '30 days';
    delete from public.rate_limits where window_start < now() - interval '2 days';
  end if;
  if today > 10000 then
    return null;
  end if;
  return new;
end;
$$;
