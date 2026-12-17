-- Run once in Supabase → SQL Editor to set the counselling prices.
-- Prices are in paise (₹1 = 100 paise). gst_percent = 0 means the student pays exactly this amount.
update public.counselling_plans set price_paise = 150000,  gst_percent = 0 where id = 'josaa';  -- ₹1,500
update public.counselling_plans set price_paise = 150000,  gst_percent = 0 where id = 'csab';   -- ₹1,500
update public.counselling_plans set price_paise = 89900,   gst_percent = 0 where id = 'aktu';   -- ₹899
update public.counselling_plans set price_paise = 1000000, gst_percent = 0 where id = 'neet';   -- ₹10,000
select id, name, price_paise / 100 as rupees, gst_percent from public.counselling_plans order by sort;
