insert into sellers (name, kind, website, verified)
select 'Camera World BD', 'website', 'https://cameraworldbd.com/', false
where not exists (select 1 from sellers where website ilike '%cameraworldbd.com%');
update sellers set verified = false where website ilike '%cameraworldbd.com%';
