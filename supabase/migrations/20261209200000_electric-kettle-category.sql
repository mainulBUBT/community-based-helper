insert into categories (slug, name, name_en, icon, variant_axes, position, parent, warranty, conditions) values
  ('electric-kettle', 'ইলেকট্রিক কেটলি', 'Electric Kettles', 'coffee', '{}', 21, null, true, array['official'])
on conflict (slug) do nothing;
