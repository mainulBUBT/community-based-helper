-- oil-ghee আর ghee-oil একই জিনিসের ডুপ্লিকেট ক্যাটাগরি ছিল; ক্যাটালগ JSON (oil-ghee-commodity.json)
-- oil-ghee বলে, তাই সেটাই ক্যানোনিকাল। সরিষার তেলের ডুপ্লিকেট পণ্যও এক করা:
-- mustard-oil (ghee-oil-এ, ডিসেম্বরের মার্জে বানানো) রেখে sorisha-tel (পুরনো slug, JSON থেকে বদলানো) মোছা হচ্ছে —
-- দুটোর অফার হুবহু এক (Chaldal/GhorerBazar/Othoba/RootFoods/Arogga/KhaasFood, ১৭টা করে); cascade-এ অফার-হিস্টোরি যাবে।
update products set category = 'oil-ghee' where slug = 'mustard-oil';
delete from products where slug = 'sorisha-tel';
delete from categories where slug = 'ghee-oil';
