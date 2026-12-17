-- ওয়াশিং মেশিন (Haier দিয়ে শুরু, Star Tech আর Apple Gadgets মিলিয়ে); এক ভার্সনের পণ্য
insert into categories (slug, name, name_en, icon, variant_axes, position, parent, warranty, conditions) values
  ('washing-machine', 'ওয়াশিং মেশিন', 'Washing Machines', 'washing-machine', '{}', 22, null, true, array['official','unofficial'])
on conflict (slug) do nothing;
