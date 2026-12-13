-- স্টাইলাস (Apple Pencil Pro দিয়ে শুরু); এক্সেসরিজের ভেতরে; এক ভার্সনের পণ্য
insert into categories (slug, name, name_en, icon, variant_axes, position, parent, warranty, conditions, verify_note, quality_note) values
  ('stylus', 'স্টাইলাস', 'Stylus Pen', 'pen-tool', '{}', 5, 'accessories', true, '{official,unofficial}', false, false)
on conflict (slug) do nothing;
