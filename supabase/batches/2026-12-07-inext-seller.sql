insert into sellers (name, kind, website, verified)
select 'iNext', 'website', 'https://www.inext.com.bd/', true
where not exists (select 1 from sellers where website ilike '%inext.com.bd%');
update sellers set verified = true where website ilike '%inext.com.bd%';
