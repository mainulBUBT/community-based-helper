-- যোগাযোগের ইমেইল: ফুটারের "আপনার সাইট লিস্ট করুন" বোতাম এখন এই ঠিকানায় মেইল খোলে
update site_settings
  set value = jsonb_set(value, '{email}', to_jsonb('mainulverse@gmail.com'::text))
  where coalesce(value ->> 'email', '') is distinct from 'mainulverse@gmail.com';
