-- ঘি আর তেল (গাওয়া ঘি, সরিষার তেল): অর্গানিক খাবারের নতুন ভাগ — আগের migration-এর পরিকল্পনা মতো ("পরে বীজ, বাদাম, তেল-ঘি")
insert into categories (slug, name, name_en, icon, variant_axes, position, parent, warranty, conditions, verify_note, quality_note) values
  ('ghee-oil', 'ঘি ও তেল', 'Ghee & Oil', 'droplet', '{capacity}', 28, 'organic-foods', false, '{official}', false, false)
on conflict (slug) do nothing;
