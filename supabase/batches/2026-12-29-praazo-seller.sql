-- Praazo: WooCommerce gadget shop (praazo.com); robots খোলা, Terms-এ scraping নিষেধ নেই।
-- About-এ নিজেরাই বলে কিছু পণ্য copied — distributor যাচাই নেই, তাই verified=false, condition unofficial।
insert into sellers (name, kind, website, verified)
select 'Praazo', 'website', 'https://praazo.com/', false
where not exists (select 1 from sellers where website ilike '%praazo.com%');
update sellers set verified = false where website ilike '%praazo.com%';
