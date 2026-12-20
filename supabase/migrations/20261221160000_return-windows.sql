-- দোকানের return / exchange উইন্ডো (২১ ডিসেম্বর ২০২৬, প্রতিটা দোকানের return নীতি পড়ে)।
-- শুধু যেখানে "কত দিনের মধ্যে ফেরত/বদল" স্পষ্ট লেখা; refund processing-এর দিন গণনা করা হয়নি।
update sellers set delivery = coalesce(delivery, '{}'::jsonb) || '{"returnDays":3}'::jsonb where website like '%babycare.com.bd%';
update sellers set delivery = coalesce(delivery, '{}'::jsonb) || '{"returnDays":3}'::jsonb where website like '%dhakastep.com%';
update sellers set delivery = coalesce(delivery, '{}'::jsonb) || '{"returnDays":2}'::jsonb where website like '%efamas.com.bd%';
update sellers set delivery = coalesce(delivery, '{}'::jsonb) || '{"returnDays":7}'::jsonb where website like '%e-mart.com.bd%';
update sellers set delivery = coalesce(delivery, '{}'::jsonb) || '{"returnDays":7}'::jsonb where website like '%hashh.store%';
update sellers set delivery = coalesce(delivery, '{}'::jsonb) || '{"returnDays":2}'::jsonb where website like '%indianmartbd.com%';
update sellers set delivery = coalesce(delivery, '{}'::jsonb) || '{"returnDays":7}'::jsonb where website like '%medeasy.health%';
update sellers set delivery = coalesce(delivery, '{}'::jsonb) || '{"returnDays":30}'::jsonb where website like '%skinrevivebd.com%';
update sellers set delivery = coalesce(delivery, '{}'::jsonb) || '{"returnDays":7}'::jsonb where website like '%skyland.com.bd%';
update sellers set delivery = coalesce(delivery, '{}'::jsonb) || '{"returnDays":7}'::jsonb where website like '%smartdeal.com.bd%';
update sellers set delivery = coalesce(delivery, '{}'::jsonb) || '{"returnDays":3}'::jsonb where website like '%sneakersbdofficial.com%';
update sellers set delivery = coalesce(delivery, '{}'::jsonb) || '{"returnDays":3}'::jsonb where website like '%umrelo.com.bd%';
