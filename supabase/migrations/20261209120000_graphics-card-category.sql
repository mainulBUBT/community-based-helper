-- গ্রাফিক্স কার্ড ডেস্কটপের ভেতরে; ভার্সন ভিডিও-মেমরি ধারে ("8GB"/"16GB"); GPU বাজার প্রায় সবই আনঅফিসিয়াল, তাই warranty false
insert into categories (slug, name, name_en, icon, variant_axes, position, parent, warranty, conditions, verify_note, quality_note) values
  ('graphics-card', 'গ্রাফিক্স কার্ড', 'Graphics Card', 'cpu', '{capacity}', 30, 'desktop', false, '{official,unofficial}', false, false)
on conflict (slug) do nothing;
