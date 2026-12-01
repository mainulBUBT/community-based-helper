-- তেল ও ঘি: সরিষার তেল, গাওয়া ঘি, ভার্জিন নারকেল তেল — অর্গানিক খাবারের ভাগ ("পরে বীজ, বাদাম, তেল-ঘি এখানেই ভাগ হবে" ধারা)
-- ঘি-তেল ভেজালের ঝুঁকি বেশি, তাই quality_note; ব্র্যান্ড-ওয়ারেন্টি নেই
insert into categories (slug, name, name_en, icon, variant_axes, position, parent, warranty, conditions, verify_note, quality_note) values
  ('oil-ghee', 'তেল ও ঘি', 'Oil & Ghee', 'droplet', '{capacity}', 28, 'organic-foods', false, '{official}', false, true)
on conflict (slug) do nothing;
