-- ক্যামেরা ক্যাটাগরি (অ্যাকশন ক্যামেরা দিয়ে শুরু); ভার্সন-অক্ষ এখনো নেই — কম্বো ভার্সন ব্যাচে
insert into categories (slug, name, name_en, icon, variant_axes, position, parent, warranty, conditions, verify_note, quality_note) values
  ('camera', 'ক্যামেরা', 'Camera', 'camera', '{}', 40, null, false, '{official,unofficial}', false, false)
on conflict (slug) do nothing;
