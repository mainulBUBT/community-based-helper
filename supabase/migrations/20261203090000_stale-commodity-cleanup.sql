-- পুরনো ব্র্যান্ডভিত্তিক গুড়/মধু পণ্য বন্ধ — একই জাত এখন কমোডিটি পণ্যের এক পাতায় সব দোকানের দামসহ দেখায়
-- (পাটালি: khejur-patali-gur, কালোজিরা: modhu-black-seed-flower-honey ইত্যাদি)।
-- মোছা নয়, শুধু active=false — দামের ইতিহাস আর অফার থেকে যায়, পাতা আর ক্যাটাগরি থেকে বাদ পড়ে।

update products set active = false where slug in (
  -- গুড় (আগের date-jaggery.json-এর ব্র্যান্ডভিত্তিক পণ্য)
  'farmers-gold-patali-gur',
  'khaas-food-patali-gur',
  'farmers-gold-jhola-gur',
  'khaas-food-jhola-gur',
  'root-date-jaggery-cubes',
  'root-date-jaggery-powder',
  -- মধু (আগের honey.json-এর জাতভিত্তিক ব্র্যান্ড পণ্য; আসল ব্র্যান্ড পণ্য Dabur/Saffola/Hamdard ইত্যাদি থাকছে)
  'khaas-food-black-seed-honey',
  'farmers-gold-black-seed-honey',
  'modern-herbal-black-cumin-flower-honey',
  'ashol-blackseed-flower-honey',
  'ashol-sundarban-natural-honey',
  'ashol-sundarban-flower-honey',
  'dabur-sundarbans-honey',
  'ashol-lychee-flower-honey',
  'ashol-mustard-flower-honey',
  'acure-mixed-flower-honey',
  'aci-pure-multifloral-honey'
);
