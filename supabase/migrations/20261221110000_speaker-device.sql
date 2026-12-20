-- speaker আসলে device: Vertech-এর ১১টা speaker পাতাই "Dhaka ৳220 · Outside Dhaka ৳220"
-- দেখায় (JSON-LD-ও 220), নীতির "Devices ৳220" সারির সাথে মিলে। watch/eardbuds/trimmer
-- সত্যিই ৳৬০/১৩০, তাই accessory-ই থাকে।
update categories set delivery_class = 'device' where slug = 'speaker';
