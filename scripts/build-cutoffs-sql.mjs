// Builds supabase/seed-cutoffs-2025.sql from the files in supabase/data/.
// Run: node scripts/build-cutoffs-sql.mjs
//
// Data files
//   josaa-full-<slug>.txt     BRANCH|QUOTA|SEAT|G-or-F|CLOSING              (official JoSAA 2025 round 6 report)
//   josaa-compact-<slug>.txt  BRANCH|QUOTA|OPEN-G|OPEN-F|EWS|OBC-NCL|SC|ST   (same report, main seat types)
//   josaa-cse-all-colleges.txt  NAME|QUOTA|CLOSING  (CSE OPEN closing rank for every NIT / IIIT / GFTI)
//   uptac-2025.txt            slug|BRANCH|QUOTA|SEAT|CLOSING|ROUND|SOURCE
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const dir = path.join(root, "supabase", "data");
const out = path.join(root, "supabase", "seed-cutoffs-2025.sql");

const PROGRAM = {
  CSE: "Computer Science and Engineering", IT: "Information Technology", ECE: "Electronics and Communication Engineering",
  EEE: "Electrical Engineering", Mechanical: "Mechanical Engineering", Civil: "Civil Engineering",
  AIDS: "Artificial Intelligence / Data Science", MnC: "Mathematics and Computing", Chemical: "Chemical Engineering",
};

// slug, code, name, type, city, state, established, admission, known_for, courses, fees, exams, placement, trending
const C = (slug, code, name, type, city, state, est, admission, known, courses, fees = null, exams = null, placement = null, trending = false) =>
  ({ slug, code, name, type, city, state, est, admission, known, courses, fees, exams, placement, trending });
const JM = "JEE Main → JoSAA";
const NIT = (slug, code, name, city, state, known = "National Institute of Technology") => C(slug, code, name, "NIT", city, state, null, JM, known, ["B.Tech"]);
const IIIT = (slug, code, name, city, state) => C(slug, code, name, "IIIT", city, state, null, JM, "Computing-focused institute", ["B.Tech CSE", "B.Tech ECE"]);
const GFTI = (slug, code, name, city, state, known = "Centrally funded technical institute") => C(slug, code, name, "GFTI", city, state, null, JM, known, ["B.Tech"]);
const UPTAC = "JEE Main → AKTU / UPTAC";

const COLLEGES = [
  NIT("nit-delhi", "NITDL", "NIT Delhi", "New Delhi", "Delhi"),
  NIT("svnit-surat", "SVNIT", "SVNIT Surat", "Surat", "Gujarat"),
  NIT("nit-jamshedpur", "NITJSR", "NIT Jamshedpur", "Jamshedpur", "Jharkhand"),
  NIT("manit-bhopal", "MANIT", "MANIT Bhopal", "Bhopal", "Madhya Pradesh"),
  NIT("nit-silchar", "NITS", "NIT Silchar", "Silchar", "Assam"),
  NIT("nit-raipur", "NITRR", "NIT Raipur", "Raipur", "Chhattisgarh"),
  NIT("nit-goa", "NITG", "NIT Goa", "Goa", "Goa"),
  NIT("nit-andhra-pradesh", "NITANP", "NIT Andhra Pradesh", "Tadepalligudem", "Andhra Pradesh"),
  NIT("nit-uttarakhand", "NITUK", "NIT Uttarakhand", "Srinagar (Garhwal)", "Uttarakhand"),
  NIT("nit-puducherry", "NITPY", "NIT Puducherry", "Karaikal", "Puducherry"),
  NIT("nit-agartala", "NITA", "NIT Agartala", "Agartala", "Tripura"),
  NIT("nit-meghalaya", "NITM", "NIT Meghalaya", "Shillong", "Meghalaya"),
  NIT("nit-sikkim", "NITSKM", "NIT Sikkim", "Ravangla", "Sikkim"),
  NIT("nit-arunachal-pradesh", "NITAR", "NIT Arunachal Pradesh", "Jote", "Arunachal Pradesh"),
  NIT("nit-manipur", "NITMN", "NIT Manipur", "Imphal", "Manipur"),
  NIT("nit-mizoram", "NITMZ", "NIT Mizoram", "Aizawl", "Mizoram"),
  NIT("nit-nagaland", "NITN", "NIT Nagaland", "Dimapur", "Nagaland"),
  IIIT("iiitm-gwalior", "IIITM", "ABV-IIITM Gwalior", "Gwalior", "Madhya Pradesh"),
  IIIT("iiit-pune", "IIITP", "IIIT Pune", "Pune", "Maharashtra"),
  IIIT("iiit-kota", "IIITK", "IIIT Kota", "Kota", "Rajasthan"),
  IIIT("iiitdm-jabalpur", "IIITDMJ", "IIITDM Jabalpur", "Jabalpur", "Madhya Pradesh"),
  IIIT("iiitdm-kancheepuram", "IIITDM", "IIITDM Kancheepuram", "Chennai", "Tamil Nadu"),
  IIIT("iiit-guwahati", "IIITG", "IIIT Guwahati", "Guwahati", "Assam"),
  IIIT("iiit-vadodara", "IIITV", "IIIT Vadodara", "Gandhinagar", "Gujarat"),
  IIIT("iiit-sri-city", "IIITS", "IIIT Sri City", "Sri City", "Andhra Pradesh"),
  IIIT("iiit-bhopal", "IIITBPL", "IIIT Bhopal", "Bhopal", "Madhya Pradesh"),
  IIIT("iiit-tiruchirappalli", "IIITT", "IIIT Tiruchirappalli", "Tiruchirappalli", "Tamil Nadu"),
  IIIT("iiit-surat", "IIITSU", "IIIT Surat", "Surat", "Gujarat"),
  IIIT("iiit-nagpur", "IIITN", "IIIT Nagpur", "Nagpur", "Maharashtra"),
  IIIT("iiitdm-kurnool", "IIITDMK", "IIITDM Kurnool", "Kurnool", "Andhra Pradesh"),
  IIIT("iiit-una", "IIITU", "IIIT Una", "Una", "Himachal Pradesh"),
  IIIT("iiit-ranchi", "IIITR", "IIIT Ranchi", "Ranchi", "Jharkhand"),
  IIIT("iiit-kottayam", "IIITKT", "IIIT Kottayam", "Kottayam", "Kerala"),
  IIIT("iiit-dharwad", "IIITDW", "IIIT Dharwad", "Dharwad", "Karnataka"),
  IIIT("iiit-kalyani", "IIITKL", "IIIT Kalyani", "Kalyani", "West Bengal"),
  IIIT("iiit-agartala", "IIITAG", "IIIT Agartala", "Agartala", "Tripura"),
  IIIT("iiit-bhagalpur", "IIITBH", "IIIT Bhagalpur", "Bhagalpur", "Bihar"),
  GFTI("iiest-shibpur", "IIEST", "IIEST Shibpur", "Howrah", "West Bengal", "One of India's oldest engineering institutes"),
  GFTI("pec-chandigarh", "PEC", "Punjab Engineering College", "Chandigarh", "Chandigarh"),
  GFTI("bit-mesra", "BIT", "BIT Mesra", "Ranchi", "Jharkhand"),
  GFTI("iiit-naya-raipur", "IIITNR", "IIIT Naya Raipur", "Naya Raipur", "Chhattisgarh"),
  GFTI("sgsits-indore", "SGSITS", "SGSITS Indore", "Indore", "Madhya Pradesh"),
  GFTI("jnu-engineering", "JNU", "JNU School of Engineering", "New Delhi", "Delhi"),
  GFTI("iiit-bhubaneswar", "IIITBBS", "IIIT Bhubaneswar", "Bhubaneswar", "Odisha"),
  GFTI("smvdu-katra", "SMVDU", "Shri Mata Vaishno Devi University", "Katra", "Jammu and Kashmir"),
  // Uttar Pradesh: government
  C("knit-sultanpur", "KNIT", "KNIT Sultanpur", "State", "Sultanpur", "Uttar Pradesh", 1976, UPTAC, "Government college under AKTU", ["B.Tech"]),
  C("biet-jhansi", "BIET", "BIET Jhansi", "State", "Jhansi", "Uttar Pradesh", 1986, UPTAC, "Government college under AKTU", ["B.Tech"]),
  C("mmmut-gorakhpur", "MMMUT", "MMMUT Gorakhpur", "State", "Gorakhpur", "Uttar Pradesh", 1962, "JEE Main → MMMUT counselling", "State technical university", ["B.Tech"]),
  // Uttar Pradesh: private (AKTU-affiliated or deemed)
  C("kiet-ghaziabad", "KIET", "KIET Group of Institutions", "Private", "Ghaziabad", "Uttar Pradesh", 1998, UPTAC, "Popular private college in Delhi NCR", ["B.Tech", "MBA"]),
  C("jss-noida", "JSSATE", "JSS Academy of Technical Education", "Private", "Noida", "Uttar Pradesh", 1998, UPTAC, "Private AKTU college in Noida", ["B.Tech", "MBA"]),
  C("akgec-ghaziabad", "AKGEC", "Ajay Kumar Garg Engineering College", "Private", "Ghaziabad", "Uttar Pradesh", 1998, UPTAC, "Private AKTU college in Ghaziabad", ["B.Tech", "MBA"]),
  C("abes-ghaziabad", "ABES", "ABES Engineering College", "Private", "Ghaziabad", "Uttar Pradesh", 2000, UPTAC, "Private AKTU college in Ghaziabad", ["B.Tech"]),
  C("glbitm-greater-noida", "GLBITM", "GL Bajaj Institute of Technology and Management", "Private", "Greater Noida", "Uttar Pradesh", 2005, UPTAC, "Private AKTU college in Greater Noida", ["B.Tech"]),
  C("galgotias-college", "GCET", "Galgotias College of Engineering and Technology", "Private", "Greater Noida", "Uttar Pradesh", 2000, UPTAC, "Private AKTU college in Greater Noida", ["B.Tech", "MBA"]),
  C("gniot-greater-noida", "GNIOT", "Greater Noida Institute of Technology (GNIOT)", "Private", "Greater Noida", "Uttar Pradesh", 2001, "JEE Main → AKTU / UPTAC · MBA: CUET PG → UPTAC", "B.Tech and AKTU MBA in Greater Noida", ["B.Tech", "MBA"], "MBA ≈ ₹1.29 L first year", "JEE Main (B.Tech), CUET PG (MBA)", null, true),
  // Private universities
  C("amity-noida", "AMITY", "Amity University Noida", "Private", "Noida", "Uttar Pradesh", 2005, "University's own admission process", "Large private university", ["B.Tech", "MBA", "BBA"], "B.Tech CSE ≈ ₹17.5 L total (4 years)"),
  C("sharda-university", "SU", "Sharda University", "Private", "Greater Noida", "Uttar Pradesh", 2009, "SUAT / university admission", "Private university in Greater Noida", ["B.Tech", "MBA"], "B.Tech CSE ≈ ₹13.6 L total (4 years)", "SUAT"),
  C("bennett-university", "BU", "Bennett University", "Private", "Greater Noida", "Uttar Pradesh", 2016, "JEE Main / university admission", "Private university by the Times Group", ["B.Tech", "MBA"], "B.Tech CSE ≈ ₹16–17 L total (4 years)", "JEE Main"),
  C("shiv-nadar-university", "SNU", "Shiv Nadar University", "Private", "Greater Noida", "Uttar Pradesh", 2011, "JEE Main, SNUSAT or CUET + interview", "Institution of Eminence, research focus", ["B.Tech"], "B.Tech tuition ≈ ₹16–22 L (4 years)", "JEE Main, SNUSAT, CUET"),
  C("jiit-noida", "JIIT", "Jaypee Institute of Information Technology", "Private", "Noida", "Uttar Pradesh", 2001, "JEE Main → JIIT counselling", "Deemed university known for CSE", ["B.Tech"], "B.Tech ≈ ₹15.6 L total (4 years)", "JEE Main"),
  // State universities outside UP
  C("dtu-delhi", "DTU", "Delhi Technological University", "State", "New Delhi", "Delhi", 1941, "JEE Main → JAC Delhi", "CSE closed at 11,352 (Delhi) and 6,200 (outside Delhi), JAC 2025 round 5", ["B.Tech"]),
  C("nsut-delhi", "NSUT", "Netaji Subhas University of Technology", "State", "New Delhi", "Delhi", 1983, "JEE Main → JAC Delhi", "Delhi state university, strong CSE and IT", ["B.Tech"]),
  C("igdtuw-delhi", "IGDTUW", "IGDTUW (women's university)", "State", "New Delhi", "Delhi", 1998, "JEE Main → JAC Delhi", "Technical university for women", ["B.Tech"]),
  // MBA / PGDM in Noida and Greater Noida (trending)
  C("gims-greater-noida", "GIMS", "GNIOT Institute of Management Studies (GIMS)", "Management", "Greater Noida", "Uttar Pradesh", 2020, "CAT / CMAT / XAT / MAT / GMAT → GD-PI", "AICTE-approved 2-year PGDM with dual specialisations", ["PGDM"], "₹8.37–8.55 L total (2 years)", "CAT, CMAT, XAT, MAT, GMAT", "Average ₹7.5 LPA (as advertised)", true),
  C("glbimr-greater-noida", "GLBIMR", "GL Bajaj Institute of Management & Research", "Management", "Greater Noida", "Uttar Pradesh", 2007, "CAT / XAT / MAT / CMAT / GMAT / ATMA", "AICTE-approved PGDM", ["PGDM"], "₹7.95 L total (2026–28)", "CAT, XAT, MAT, CMAT, GMAT, ATMA", "Average ₹10.5 LPA, highest ₹23 LPA (reported)", true),
  C("bimtech-greater-noida", "BIMTECH", "Birla Institute of Management Technology (BIMTECH)", "Management", "Greater Noida", "Uttar Pradesh", 1988, "CAT / XAT and other MBA exams", "NIRF-ranked PGDM school", ["PGDM"], "≈ ₹14 L total (2 years)", "CAT, XAT, CMAT, GMAT", null, true),
  C("jaipuria-noida", "JIM", "Jaipuria Institute of Management, Noida", "Management", "Noida", "Uttar Pradesh", 2004, "CAT / XAT / CMAT / MAT / GMAT", "NIRF-ranked, AACSB-accredited group", ["PGDM"], "₹16.5 L total (2026–28)", "CAT, XAT, CMAT, MAT, GMAT", "Average ≈ ₹11 LPA (reported)", true),
  C("amity-business-school", "ABS", "Amity Business School, Noida", "Management", "Noida", "Uttar Pradesh", 1995, "CAT / CMAT / XAT / MAT / GMAT", "MBA in many specialisations", ["MBA"], "₹13.8–15.8 L total, by specialisation", "CAT, CMAT, XAT, MAT, GMAT", null, true),
  C("iilm-greater-noida", "IILM", "IILM Graduate School of Management", "Management", "Greater Noida", "Uttar Pradesh", 1993, "CAT / XAT / CMAT / MAT", "PGDM in Greater Noida", ["PGDM"], "≈ ₹5.4 L first year", "CAT, XAT, CMAT, MAT", null, true),
  C("lloyd-business-school", "LBS", "Lloyd Business School", "Management", "Greater Noida", "Uttar Pradesh", null, "MBA entrance exam + interview", "PGDM and MBA in Greater Noida", ["PGDM", "MBA"], "≈ ₹7 L total (PGDM)", "CAT, MAT, CMAT", null, true),
];

// Names in josaa-cse-all-colleges.txt → slugs
const NAME_TO_SLUG = {
  "NIT Rourkela": "nit-rourkela", "NIT Calicut": "nit-calicut", "NIT Patna": "nit-patna", "NIT Silchar": "nit-silchar",
  "NIT Raipur": "nit-raipur", "NIT Goa": "nit-goa", "NIT Andhra Pradesh": "nit-andhra-pradesh", "NIT Uttarakhand": "nit-uttarakhand",
  "NIT Puducherry": "nit-puducherry", "NIT Agartala": "nit-agartala", "NIT Meghalaya": "nit-meghalaya", "NIT Srinagar": "nit-srinagar",
  "NIT Sikkim": "nit-sikkim", "NIT Arunachal Pradesh": "nit-arunachal-pradesh", "NIT Manipur": "nit-manipur", "NIT Mizoram": "nit-mizoram",
  "NIT Nagaland": "nit-nagaland", "IIITDM Jabalpur": "iiitdm-jabalpur", "IIITDM Kancheepuram": "iiitdm-kancheepuram",
  "IIIT Guwahati": "iiit-guwahati", "IIIT Vadodara": "iiit-vadodara", "IIIT Sri City": "iiit-sri-city", "IIIT Bhopal": "iiit-bhopal",
  "IIIT Tiruchirappalli": "iiit-tiruchirappalli", "IIIT Surat": "iiit-surat", "IIIT Nagpur": "iiit-nagpur", "IIIT Kurnool": "iiitdm-kurnool",
  "IIIT Una": "iiit-una", "IIIT Ranchi": "iiit-ranchi", "IIIT Kottayam": "iiit-kottayam", "IIIT Dharwad": "iiit-dharwad",
  "IIIT Kalyani": "iiit-kalyani", "IIIT Agartala": "iiit-agartala", "IIIT Bhagalpur": "iiit-bhagalpur", "PEC Chandigarh": "pec-chandigarh",
  "BIT Mesra": "bit-mesra", "IIIT Naya Raipur": "iiit-naya-raipur", "SGSITS Indore": "sgsits-indore", "JNU Delhi": "jnu-engineering",
  "IIIT Bhubaneswar": "iiit-bhubaneswar", "SMVDU Katra": "smvdu-katra",
};

const lines = (f) => fs.readFileSync(path.join(dir, f), "utf8").split("\n").map((l) => l.trim()).filter((l) => l && !l.startsWith("#"));
const q = (v) => (v === null || v === undefined ? "null" : `'${String(v).replace(/'/g, "''")}'`);
const arr = (a) => `'{${a.map((x) => `"${x.replace(/"/g, '\\"')}"`).join(",")}}'`;
const num = (s) => { const n = Number(String(s).replace(/[,\s]/g, "")); return Number.isFinite(n) && n > 0 ? Math.round(n) : null; };

// key → row; duplicates keep the stricter (lower) closing rank so we never over-promise.
const rows = new Map();
function add(r) {
  if (!r.closing) return;
  const key = [r.counselling, r.slug, r.branch, r.quota, r.seat, r.gender].join("|");
  const old = rows.get(key);
  if (!old || r.closing < old.closing) rows.set(key, r);
}
const JOSAA_SRC = "JoSAA 2025 round 6 (official opening and closing rank report)";

for (const f of fs.readdirSync(dir).filter((f) => f.startsWith("josaa-full-"))) {
  const slug = f.slice("josaa-full-".length, -4);
  for (const l of lines(f)) {
    const [branch, quota, seat, g, closing] = l.split("|");
    add({ counselling: "josaa", slug, branch, quota, seat, gender: g === "F" ? "Female-only" : "Gender-Neutral", closing: num(closing), year: 2025, round: 6, source: JOSAA_SRC });
  }
}
const SEATS = [["OPEN", "Gender-Neutral"], ["OPEN", "Female-only"], ["EWS", "Gender-Neutral"], ["OBC-NCL", "Gender-Neutral"], ["SC", "Gender-Neutral"], ["ST", "Gender-Neutral"]];
for (const f of fs.readdirSync(dir).filter((f) => f.startsWith("josaa-compact-"))) {
  const slug = f.slice("josaa-compact-".length, -4);
  for (const l of lines(f)) {
    const [branch, quota, ...vals] = l.split("|");
    SEATS.forEach(([seat, gender], i) => add({ counselling: "josaa", slug, branch, quota, seat, gender, closing: num(vals[i]), year: 2025, round: 6, source: JOSAA_SRC }));
  }
}
for (const l of lines("josaa-cse-all-colleges.txt")) {
  const [name, quota, closing] = l.split("|");
  const slug = NAME_TO_SLUG[name];
  if (!slug) throw new Error(`No slug for ${name}`);
  add({ counselling: "josaa", slug, branch: "CSE", quota, seat: "OPEN", gender: "Gender-Neutral", closing: num(closing), year: 2025, round: 6, source: JOSAA_SRC });
}
for (const l of lines("uptac-2025.txt")) {
  const [slug, branch, quota, seat, closing, round, source] = l.split("|");
  const prog = source.match(/\(([^)]*(?:AI|Data)[^)]*)\)/);
  add({ counselling: "uptac", slug, branch, quota, seat, gender: "Gender-Neutral", closing: num(closing), year: 2025, round: Number(round),
    program: prog ? prog[1] : undefined, source: `UPTAC 2025 last available round, compiled from ${source.replace(/\s*\(.*\)$/, "")}` });
}

const known = new Set(COLLEGES.map((c) => c.slug));
const existing = ["nit-trichy","nit-surathkal","nit-warangal","nit-calicut","mnnit-allahabad","mnit-jaipur","nit-rourkela","vnit-nagpur","nit-kurukshetra",
  "nit-durgapur","nit-jalandhar","nit-patna","nit-hamirpur","nit-srinagar","iiit-allahabad","iiit-lucknow","hbtu-kanpur","iet-lucknow"];
for (const r of rows.values()) if (!known.has(r.slug) && !existing.includes(r.slug)) throw new Error(`Unknown college ${r.slug}`);

let sql = `-- Real cut-offs and more colleges. Run AFTER seed.sql (and migration 0004). GENERATED by scripts/build-cutoffs-sql.mjs from supabase/data/ — edit the data, then re-run.
-- JoSAA: 2025 round 6 (final) closing ranks from the official JoSAA opening and closing rank report.
-- UPTAC: 2025 closing ranks from the last round each source reported, compiled from public pages that quote
--        the official UPTAC OR-CR. Check uptac.samarth.edu.in before advising a student.

-- More colleges (updated in place if the slug already exists)
insert into public.colleges (slug, short_code, name, type, city, state, established, admission, known_for, courses, fees, exams, placement, trending) values
${COLLEGES.map((c) => `(${[q(c.slug), q(c.code), q(c.name), q(c.type), q(c.city), q(c.state), c.est ?? "null", q(c.admission), q(c.known), arr(c.courses), q(c.fees), q(c.exams), q(c.placement), c.trending].join(",")})`).join(",\n")}
on conflict (slug) do update set short_code = excluded.short_code, name = excluded.name, type = excluded.type, city = excluded.city,
  state = excluded.state, established = coalesce(excluded.established, public.colleges.established), admission = excluded.admission,
  known_for = excluded.known_for, courses = excluded.courses, fees = excluded.fees, exams = excluded.exams,
  placement = excluded.placement, trending = excluded.trending;

update public.colleges set admission = 'JEE Main → HBTU counselling', known_for = 'State technical university, est. 1921' where slug = 'hbtu-kanpur';
update public.colleges set known_for = 'Top government college under AKTU' where slug = 'iet-lucknow';

-- Remove the old sample cut-offs and any earlier copy of this data
delete from public.cutoffs where is_sample or (year = 2025 and source is not null);

insert into public.cutoffs (counselling, college_id, program, branch, quota, seat_type, gender, year, round, closing_rank, is_sample, source)
select v.counselling, c.id, v.program, v.branch, v.quota, v.seat_type, v.gender, v.year, v.round, v.closing_rank, false, v.source
from (values
${[...rows.values()].map((r) => `(${[q(r.counselling), q(r.slug), q(r.program ?? PROGRAM[r.branch]), q(r.branch), q(r.quota), q(r.seat), q(r.gender), r.year, r.round, r.closing, q(r.source)].join(",")})`).join(",\n")}
) as v(counselling, slug, program, branch, quota, seat_type, gender, year, round, closing_rank, source)
join public.colleges c on c.slug = v.slug;
`;
fs.writeFileSync(out, sql);
const count = (k) => [...rows.values()].filter((r) => r.counselling === k).length;
console.log(`Wrote ${path.relative(root, out)}: ${COLLEGES.length} colleges, ${count("josaa")} JoSAA rows, ${count("uptac")} UPTAC rows`);
