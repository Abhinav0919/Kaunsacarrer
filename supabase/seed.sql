-- KaunsaCareer starter data. Run after 0001_init.sql.
-- Cut-offs are not in this file: seed-cutoffs-2025.sql loads JoSAA 2025 and UPTAC 2025 closing ranks.

insert into public.colleges (slug, short_code, name, type, city, state, established, admission, known_for, courses) values
('iit-bombay','IITB','IIT Bombay','IIT','Mumbai','Maharashtra',1958,'JEE Advanced → JoSAA','Top cut-offs, strong startup culture','{B.Tech CSE,B.Tech EE,B.Des}'),
('iit-delhi','IITD','IIT Delhi','IIT','New Delhi','Delhi',1961,'JEE Advanced → JoSAA','Research and industry links in Delhi','{B.Tech CSE,B.Tech Maths & Computing}'),
('iit-madras','IITM','IIT Madras','IIT','Chennai','Tamil Nadu',1959,'JEE Advanced → JoSAA','Research park and online BS degree','{B.Tech CSE,BS Data Science}'),
('iit-kharagpur','IITKGP','IIT Kharagpur','IIT','Kharagpur','West Bengal',1951,'JEE Advanced → JoSAA','Oldest IIT, huge residential campus','{B.Tech,Dual degree,B.Arch}'),
('nit-trichy','NITT','NIT Tiruchirappalli','NIT','Tiruchirappalli','Tamil Nadu',1964,'JEE Main → JoSAA','Leading NIT for placements','{B.Tech CSE,B.Tech ECE,B.Arch}'),
('nit-surathkal','NITK','NIT Karnataka, Surathkal','NIT','Surathkal','Karnataka',1960,'JEE Main → JoSAA','Beachside campus, strong CSE','{B.Tech CSE,B.Tech IT}'),
('nit-warangal','NITW','NIT Warangal','NIT','Warangal','Telangana',1959,'JEE Main → JoSAA','First NIT, strong core branches','{B.Tech CSE,B.Tech ECE}'),
('nit-calicut','NITC','NIT Calicut','NIT','Kozhikode','Kerala',1961,'JEE Main → JoSAA','Strong CSE and ECE','{B.Tech CSE,B.Tech ECE,B.Arch}'),
('mnnit-allahabad','MNNIT','MNNIT Allahabad','NIT','Prayagraj','Uttar Pradesh',1961,'JEE Main → JoSAA','Top NIT in Uttar Pradesh','{B.Tech CSE,B.Tech ECE}'),
('mnit-jaipur','MNIT','MNIT Jaipur','NIT','Jaipur','Rajasthan',1963,'JEE Main → JoSAA','Large campus in Jaipur','{B.Tech CSE,B.Tech ECE}'),
('nit-rourkela','NITR','NIT Rourkela','NIT','Rourkela','Odisha',1961,'JEE Main → JoSAA','Big green campus, active clubs','{B.Tech CSE,B.Tech ECE}'),
('vnit-nagpur','VNIT','VNIT Nagpur','NIT','Nagpur','Maharashtra',1960,'JEE Main → JoSAA','Central India location','{B.Tech CSE,B.Tech ECE}'),
('nit-kurukshetra','NITKKR','NIT Kurukshetra','NIT','Kurukshetra','Haryana',1963,'JEE Main → JoSAA','Close to Delhi NCR','{B.Tech CSE,B.Tech ECE}'),
('nit-durgapur','NITDGP','NIT Durgapur','NIT','Durgapur','West Bengal',1960,'JEE Main → JoSAA','Steady placements','{B.Tech CSE,B.Tech ECE}'),
('nit-jalandhar','NITJ','NIT Jalandhar','NIT','Jalandhar','Punjab',1987,'JEE Main → JoSAA','Wide range of branches','{B.Tech CSE,B.Tech ECE}'),
('nit-patna','NITP','NIT Patna','NIT','Patna','Bihar',1886,'JEE Main → JoSAA','Historic campus on the Ganga','{B.Tech CSE,B.Tech ECE}'),
('nit-hamirpur','NITH','NIT Hamirpur','NIT','Hamirpur','Himachal Pradesh',1986,'JEE Main → JoSAA','Hill campus','{B.Tech CSE,B.Tech ECE}'),
('nit-srinagar','NITSRI','NIT Srinagar','NIT','Srinagar','Jammu and Kashmir',1960,'JEE Main → JoSAA','Campus by Dal Lake','{B.Tech CSE,B.Tech ECE}'),
('iiit-hyderabad','IIITH','IIIT Hyderabad','IIIT','Hyderabad','Telangana',1998,'JEE Main / UGEE','Research-heavy computing','{B.Tech CSE,B.Tech ECE}'),
('iiit-allahabad','IIITA','IIIT Allahabad','IIIT','Prayagraj','Uttar Pradesh',1999,'JEE Main → JoSAA','IT focused institute','{B.Tech IT,B.Tech ECE}'),
('iiit-lucknow','IIITL','IIIT Lucknow','IIIT','Lucknow','Uttar Pradesh',2015,'JEE Main → JoSAA','Newer IIIT with CS focus','{B.Tech CSE,B.Tech IT}'),
('aiims-delhi','AIIMS','AIIMS New Delhi','Medical','New Delhi','Delhi',1956,'NEET UG → MCC','India''s top medical institute','{MBBS,B.Sc Nursing}'),
('cmc-vellore','CMC','CMC Vellore','Medical','Vellore','Tamil Nadu',1900,'NEET UG + CMC process','Known for patient care','{MBBS,B.Sc Nursing}'),
('kgmu-lucknow','KGMU','KGMU Lucknow','Medical','Lucknow','Uttar Pradesh',1911,'NEET UG → UP counselling','Large hospital network','{MBBS,BDS}'),
('nid-ahmedabad','NID','NID Ahmedabad','Design','Ahmedabad','Gujarat',1961,'NID DAT','India''s best-known design school','{B.Des}'),
('nift-delhi','NIFT','NIFT Delhi','Design','New Delhi','Delhi',1986,'NIFT entrance','Fashion and textile design','{B.Des Fashion,B.FTech}'),
('nlsiu-bengaluru','NLSIU','NLSIU Bengaluru','Law','Bengaluru','Karnataka',1987,'CLAT','Top-ranked law school','{BA LLB (Hons)}'),
('nalsar-hyderabad','NALSAR','NALSAR Hyderabad','Law','Hyderabad','Telangana',1998,'CLAT','Strong corporate law placements','{BA LLB (Hons)}'),
('iim-indore','IIMI','IIM Indore (IPM)','Management','Indore','Madhya Pradesh',1996,'IPMAT','IIM degree after Class 12','{Integrated BBA + MBA}'),
('hbtu-kanpur','HBTU','HBTU Kanpur','State','Kanpur','Uttar Pradesh',1921,'JEE Main → AKTU / UPTAC','Historic UP state university','{B.Tech CSE,B.Tech Chemical}'),
('iet-lucknow','IET','IET Lucknow','State','Lucknow','Uttar Pradesh',1984,'JEE Main → AKTU / UPTAC','Top AKTU college','{B.Tech CSE,B.Tech ECE}')
on conflict (slug) do nothing;

-- Real cut-offs are loaded by seed-cutoffs-2025.sql (generated from supabase/data/).

insert into public.counselling_plans (id, name, description, price_paise, includes, steps, sort) values
('josaa','JoSAA','For IITs, NITs, IIITs and GFTIs through JEE Main and JEE Advanced.', 150000,
 '{"One-on-one counsellor for all JoSAA rounds","Personal choice list ordered for your rank, category and home state","Freeze, float or slide advice after every round","Document and reporting checklist","WhatsApp support until you report to college"}',
 '["Booked","First call","Choice list","Round 1","Round 2","Round 3","Rounds 4–6","Reporting"]', 1),
('csab','CSAB','Special rounds for vacant seats in NITs, IIITs and GFTIs after JoSAA.', 150000,
 '{"Vacancy analysis after JoSAA ends","Fresh choice list for CSAB rounds","Help with withdrawal and refund rules","WhatsApp support through all special rounds"}',
 '["Booked","Review","Vacancies","Choice list","Special rounds","Reporting"]', 2),
('aktu','AKTU / UPTAC','Uttar Pradesh state engineering admissions through UPTAC.', 89900,
 '{"UP college list by rank, fees and location","Home-state quota guidance","Round-by-round choice support","Document checklist for UP counselling"}',
 '["Booked","First call","College list","Rounds","Admission"]', 3),
('neet','NEET UG','MCC all-India quota, deemed universities and state quota counselling.', 1000000,
 '{"All-India quota and state quota strategy","Government, private and deemed college comparison","Fees and bond comparison","Round and stray vacancy support","WhatsApp support until you join"}',
 '["Booked","First call","Strategy","MCC rounds","State rounds","Joining"]', 4);

insert into public.communities (slug, name, description, topic, color) values
('jee-2027','JEE 2027 aspirants','Doubts, mock tests and daily targets','JEE','#2b59ff'),
('neet-droppers','NEET droppers','Study plans for the second attempt','NEET','#e0452b'),
('josaa-help','JoSAA counselling help','Round updates and choice filling','Counselling','#ff6b4a'),
('nit-iiit-seniors','NIT and IIIT seniors','Ask about campus, hostels and placements','Seniors','#178a57'),
('design-creative','Design and creative','UCEED, NID DAT prep and portfolios','Design','#b7337a'),
('women-in-stem','Women in STEM','Mentorship from engineers and doctors','Mentorship','#6a4fd8'),
('aktu-help','AKTU / UPTAC help','UP engineering counselling questions','Counselling','#c28a00');

-- Sample jobs with placeholder companies. Delete before launch and add real listings.
insert into public.jobs (title, company, location, type, remote, pay, duration, tasks, skills) values
('Frontend developer intern','Brightpath Labs (sample)','Remote','Internship',true,'Stipend','3 months','{"Build pages in React for a student app","Fix bugs and write small tests","Join weekly design reviews"}','{React,CSS,Git}'),
('Data analyst intern','Northfield Analytics (sample)','Bengaluru','Internship',false,'Stipend','6 months','{"Clean and analyse sales data","Make weekly dashboards","Present findings to the team"}','{SQL,Excel,Python}'),
('Physics tutor, JEE','Rankup Tutors (sample)','Lucknow','Part-time',false,'Per hour','Flexible','{"Teach JEE Physics to small batches","Solve doubts after class","Make short practice sheets"}','{Physics,Teaching}');

insert into public.articles (slug, tag, title, summary, read_mins, published) values
('freeze-float-slide','JoSAA','JoSAA seat allotment: freeze, float or slide explained','What each option means and which one suits your rank.',5,true),
('read-closing-ranks','Cut-offs','How to read JoSAA opening and closing ranks','Why closing ranks move between rounds and how to use them.',6,true),
('csab-who-should-register','CSAB','CSAB special rounds: who should register','When CSAB makes sense after JoSAA ends.',4,true),
('mcc-vs-state','NEET','MCC vs state quota: where to register first','How all-India and state counselling run side by side.',6,true),
('uptac-documents','AKTU','UPTAC counselling: documents checklist','Everything to keep ready before the first round.',3,true);

-- Prices shown are the full amount the student pays (no GST added on top). Change in /admin → Plans.
update public.counselling_plans set gst_percent = 0;
