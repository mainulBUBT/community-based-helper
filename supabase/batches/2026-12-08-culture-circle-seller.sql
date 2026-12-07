-- ২০২৬-১২-০৮: Culture Circle (culture-circle.com) — বহুদেশী authentic sneaker resell marketplace।
-- robots.txt খোলা (সব UA allow, /api/ বন্ধ), product sitemap আছে; পাতার ভেতরের JSON-এ সাইজ-দাম (cultureCircleVariants parser)।
-- CalicoZ আমাদের ক্যাটালগের একমাত্র এই দোকানের পণ্য; বাকি স্নিকার পণ্যগুলোর দাম discover নিজেই খুঁজে নেবে।
insert into sellers (name, kind, website, verified)
select 'Culture Circle', 'website', 'https://www.culture-circle.com/', true
where not exists (select 1 from sellers where website ilike '%culture-circle.com%');
update sellers set verified = true where website ilike '%culture-circle.com%';
