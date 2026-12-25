// Builds supabase/seed-cutoffs-2026.sql from the official 2026 reports in supabase/data/.
// Run: node scripts/build-cutoffs-2026.mjs
//
//   josaa-2026-round5.csv  JoSAA 2026 round 5 (final) opening and closing ranks, from
//                          josaa.admissions.nic.in/applicant/SeatAllotmentResult/CurrentORCR.aspx
//   uptac-2026.csv         UPTAC 2026-27 opening and closing ranks (JEE Main rows, open and girls' seats), from
//                          uptac.samarth.edu.in/index.php/cut-off-matrix/index
//
// Kept: 4-year B.Tech in the nine branch groups the predictor offers. IITs use JEE Advanced ranks, so they are left out.
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const data = (f) => path.join(root, "supabase", "data", f);

const J = "JEE Main → JoSAA", U = "JEE Main → AKTU / UPTAC";

// Official JoSAA name (start of it, spaces and commas ignored) → slug, or a new college [slug, code, name, type, city, state]
const nit = (slug) => slug, gfti = (slug, code, name, city, state) => [slug, code, name, "GFTI", city, state];
const JOSAA = {
  "National Institute of Technology Agartala": nit("nit-agartala"), "National Institute of Technology Andhra Pradesh": "nit-andhra-pradesh",
  "National Institute of Technology Arunachal Pradesh": "nit-arunachal-pradesh", "National Institute of Technology Calicut": "nit-calicut",
  "National Institute of Technology Delhi": "nit-delhi", "National Institute of Technology Durgapur": "nit-durgapur",
  "National Institute of Technology Goa": "nit-goa", "National Institute of Technology Hamirpur": "nit-hamirpur",
  "National Institute of Technology Karnataka": "nit-surathkal", "National Institute of Technology Meghalaya": "nit-meghalaya",
  "National Institute of Technology Nagaland": "nit-nagaland", "National Institute of Technology Patna": "nit-patna",
  "National Institute of Technology Puducherry": "nit-puducherry", "National Institute of Technology Raipur": "nit-raipur",
  "National Institute of Technology Sikkim": "nit-sikkim", "National Institute of Technology Jamshedpur": "nit-jamshedpur",
  "National Institute of Technology Kurukshetra": "nit-kurukshetra", "National Institute of Technology Manipur": "nit-manipur",
  "National Institute of Technology Mizoram": "nit-mizoram", "National Institute of Technology Rourkela": "nit-rourkela",
  "National Institute of Technology Silchar": "nit-silchar", "National Institute of Technology Srinagar": "nit-srinagar",
  "National Institute of Technology Tiruchirappalli": "nit-trichy", "National Institute of Technology Uttarakhand": "nit-uttarakhand",
  "National Institute of Technology Warangal": "nit-warangal", "Dr. B R Ambedkar National Institute": "nit-jalandhar",
  "Malaviya National Institute": "mnit-jaipur", "Maulana Azad National Institute": "manit-bhopal", "Motilal Nehru National Institute": "mnnit-allahabad",
  "Sardar Vallabhbhai National Institute": "svnit-surat", "Visvesvaraya National Institute": "vnit-nagpur",
  "Indian Institute of Engineering Science": "iiest-shibpur",
  "Atal Bihari Vajpayee": "iiitm-gwalior", "Indian Institute of Information Technology (IIIT) Nagpur": "iiit-nagpur",
  "Indian Institute of Information Technology (IIIT) Pune": "iiit-pune", "Indian Institute of Information Technology (IIIT) Ranchi": "iiit-ranchi",
  "Indian Institute of Information Technology (IIIT) Sri City": "iiit-sri-city", "Indian Institute of Information Technology (IIIT)Kota": "iiit-kota",
  "Indian Institute of Information Technology Bhagalpur": "iiit-bhagalpur", "Indian Institute of Information Technology Bhopal": "iiit-bhopal",
  "Indian Institute of Information Technology Design & Manufacturing Kurnool": "iiitdm-kurnool",
  "Indian Institute of Information Technology Design & Manufacturing Kancheepuram": "iiitdm-kancheepuram",
  "Indian Institute of Information Technology Guwahati": "iiit-guwahati", "Indian Institute of Information Technology Lucknow": "iiit-lucknow",
  "Indian Institute of Information Technology Surat": "iiit-surat", "Indian Institute of Information Technology Tiruchirappalli": "iiit-tiruchirappalli",
  "Indian Institute of Information Technology(IIIT) Dharwad": "iiit-dharwad", "Indian Institute of Information Technology(IIIT) Kalyani": "iiit-kalyani",
  "Indian Institute of Information Technology(IIIT) Kottayam": "iiit-kottayam", "Indian Institute of Information Technology(IIIT) Una": "iiit-una",
  "Indian Institute of Information Technology(IIIT) Vadodara": "iiit-vadodara", "Indian Institute of Information Technology Agartala": "iiit-agartala",
  "Indian Institute of Information Technology Allahabad": "iiit-allahabad", "Pt. Dwarka Prasad Mishra": "iiitdm-jabalpur",
  "Indian Institute of Information Technology(IIIT) Kilohrad": ["iiit-sonepat", "IIITSON", "IIIT Sonepat", "IIIT", "Sonepat", "Haryana"],
  "Indian Institute of Information Technology Senapati Manipur": ["iiit-manipur", "IIITMN", "IIIT Manipur", "IIIT", "Senapati", "Manipur"],
  "Indian Institute of Information Technology Vadodara International": ["iiit-vadodara-diu", "IIITVICD", "IIIT Vadodara, Diu campus", "IIIT", "Diu", "Dadra and Nagar Haveli and Daman and Diu"],
  "Indian Institute of Information Technology Raichur": ["iiit-raichur", "IIITRC", "IIIT Raichur", "IIIT", "Raichur", "Karnataka"],
  "International Institute of Information Technology Bhubaneswar": "iiit-bhubaneswar", "International Institute of Information Technology Naya Raipur": "iiit-naya-raipur",
  "Birla Institute of Technology Mesra": "bit-mesra", "Jawaharlal Nehru University": "jnu-engineering", "Punjab Engineering College": "pec-chandigarh",
  "Shri G. S. Institute": "sgsits-indore", "Shri Mata Vaishno Devi": "smvdu-katra",
  "Birla Institute of Technology Deoghar": gfti("bit-deoghar", "BITD", "BIT Mesra, Deoghar campus", "Deoghar", "Jharkhand"),
  "Birla Institute of Technology Patna": gfti("bit-patna", "BITP", "BIT Mesra, Patna campus", "Patna", "Bihar"),
  "Assam University": gfti("assam-university", "AUS", "Assam University, Silchar", "Silchar", "Assam"),
  "CU Jharkhand": gfti("cu-jharkhand", "CUJ", "Central University of Jharkhand", "Ranchi", "Jharkhand"),
  "Central University of Haryana": gfti("cu-haryana", "CUH", "Central University of Haryana", "Mahendragarh", "Haryana"),
  "Central University of Jammu": gfti("cu-jammu", "CUJMU", "Central University of Jammu", "Jammu", "Jammu and Kashmir"),
  "Central University of Karnataka": gfti("cu-karnataka", "CUK", "Central University of Karnataka", "Kalaburagi", "Karnataka"),
  "Central University of Punjab": gfti("cu-punjab", "CUPB", "Central University of Punjab", "Bathinda", "Punjab"),
  "Central University of Rajasthan": gfti("cu-rajasthan", "CURAJ", "Central University of Rajasthan", "Ajmer", "Rajasthan"),
  "Central institute of Technology Kokrajar": gfti("cit-kokrajhar", "CITK", "CIT Kokrajhar", "Kokrajhar", "Assam"),
  "Chhattisgarh Swami": gfti("csvtu-bhilai", "CSVTU", "CSVTU Bhilai", "Bhilai", "Chhattisgarh"),
  "Gati Shakti": gfti("gati-shakti-vadodara", "GSV", "Gati Shakti Vishwavidyalaya", "Vadodara", "Gujarat"),
  "Ghani Khan": gfti("gkciet-malda", "GKCIET", "GKCIET Malda", "Malda", "West Bengal"),
  "Gurukula Kangri": gfti("gurukula-kangri", "GKV", "Gurukula Kangri (Deemed to be University)", "Haridwar", "Uttarakhand"),
  "Indian Institute of Carpet": gfti("iict-bhadohi", "IICT", "Indian Institute of Carpet Technology", "Bhadohi", "Uttar Pradesh"),
  "Institute of Engineering and Technology Dr. H. S. Gour": gfti("hs-gour-sagar", "DHSGU", "Dr. H. S. Gour University, Sagar", "Sagar", "Madhya Pradesh"),
  "Institute of Infrastructure": gfti("iitram-ahmedabad", "IITRAM", "IITRAM Ahmedabad", "Ahmedabad", "Gujarat"),
  "Institute of Chemical Technology Mumbai": gfti("ict-bhubaneswar", "ICTIOC", "ICT Mumbai, IndianOil Odisha campus", "Bhubaneswar", "Odisha"),
  "Islamic University": gfti("iust-kashmir", "IUST", "Islamic University of Science and Technology", "Awantipora", "Jammu and Kashmir"),
  "J.K. Institute": gfti("jk-institute-allahabad", "JKIAPT", "J.K. Institute, University of Allahabad", "Prayagraj", "Uttar Pradesh"),
  "Mizoram University": gfti("mizoram-university", "MZU", "Mizoram University", "Aizawl", "Mizoram"),
  "National Institute of Advanced Manufacturing": gfti("niamt-ranchi", "NIAMT", "NIAMT Ranchi", "Ranchi", "Jharkhand"),
  "National Institute of Technical Teachers": gfti("nitttr-bhopal", "NITTTR", "NITTTR Bhopal", "Bhopal", "Madhya Pradesh"),
  "North Eastern Regional": gfti("nerist", "NERIST", "NERIST Nirjuli", "Itanagar", "Arunachal Pradesh"),
  "North-Eastern Hill": gfti("nehu-shillong", "NEHU", "North-Eastern Hill University", "Shillong", "Meghalaya"),
  "Puducherry Technological": gfti("ptu-puducherry", "PTU", "Puducherry Technological University", "Puducherry", "Puducherry"),
  "Rajiv Gandhi National Aviation": gfti("rgnau-amethi", "RGNAU", "Rajiv Gandhi National Aviation University", "Amethi", "Uttar Pradesh"),
  "Sant Longowal": gfti("sliet-longowal", "SLIET", "SLIET Longowal", "Longowal", "Punjab"),
  "School of Engineering Tezpur": gfti("tezpur-university", "TU", "Tezpur University", "Tezpur", "Assam"),
  "School of Studies of Engineering": gfti("ggv-bilaspur", "GGV", "Guru Ghasidas Vishwavidyalaya", "Bilaspur", "Chhattisgarh"),
  "University of Hyderabad": gfti("university-of-hyderabad", "UOH", "University of Hyderabad", "Hyderabad", "Telangana"),
};
for (const [city, state] of [["Agartala", "Tripura"], ["Aizawl", "Mizoram"], ["Ajmer", "Rajasthan"], ["Aurangabad", "Maharashtra"], ["Calicut", "Kerala"],
  ["Gorakhpur", "Uttar Pradesh"], ["Imphal", "Manipur"], ["Kohima", "Nagaland"], ["Patna", "Bihar"], ["Ropar", "Punjab"], ["Srinagar", "Jammu and Kashmir"]])
  JOSAA[`National Institute of Electronics and Information Technology ${city}`] = gfti(`nielit-${city.toLowerCase()}`, "NIELIT", `NIELIT ${city}`, city, state);

// Official UPTAC name → slug or new college
const st = (slug, code, name, city) => [slug, code, name, "State", city, "Uttar Pradesh"], pv = (slug, code, name, city) => [slug, code, name, "Private", city, "Uttar Pradesh"];
const UPTAC = {
  "INSTITUTE OF ENGINEERING & TECHNOLOGY,LUCKNOW": "iet-lucknow", "KAMLA NEHRU INSTITUTE OF TECHNOLOGY,SULTANPUR": "knit-sultanpur",
  "BUNDELKHAND INSTITUTE OF ENGINEERING & TECHNOLOGY,JHANSI": "biet-jhansi", "ABES ENGG.COLLEGE,GHAZIABAD": "abes-ghaziabad",
  "AJAY KUMAR GARG ENGG. COLLEGE,GHAZIABAD": "akgec-ghaziabad", "G.L. BAJAJ INSTITUTE OF TECHNOLOGY & MANAGEMENT,GAUTAM BUDDH NAGAR": "glbitm-greater-noida",
  "GALGOTIA'S COLLEGE OF ENGG. & TECHNOLOGY,GAUTAM BUDDH NAGAR": "galgotias-college", "GREATER NOIDA INSTITUTE OF TECHNOLOGY,GAUTAM BUDDH NAGAR": "gniot-greater-noida",
  // Government colleges and state university campuses
  "CENTRE FOR ADVANCE STUDIES,LUCKNOW": st("cas-lucknow", "CAS", "Centre for Advanced Studies, AKTU", "Lucknow"),
  "DR.AMBEDKAR INSTITUTE OF TECHNOLOGY FOR DIVYANGJAN, U.P., KANPUR": st("aitd-kanpur", "AITD", "Dr. Ambedkar Institute of Technology for Divyangjan", "Kanpur"),
  "UTTAR PRADESH TEXTILE TECHNOLOGY INSTITUTE,KANPUR": st("uptti-kanpur", "UPTTI", "UP Textile Technology Institute", "Kanpur"),
  "INSTITUTE OF ENGG. & RURAL TECHNOLOGY,ALLAHABAD": st("iert-prayagraj", "IERT", "Institute of Engineering and Rural Technology", "Prayagraj"),
  "RAJKIYA ENGINEERING COLLEGE,AMBEDKAR NAGAR": st("rec-ambedkar-nagar", "RECABN", "Rajkiya Engineering College, Ambedkar Nagar", "Ambedkar Nagar"),
  "RAJKIYA ENGINEERING COLLEGE,AZAMGARH": st("rec-azamgarh", "RECA", "Rajkiya Engineering College, Azamgarh", "Azamgarh"),
  "RAJKIYA ENGINEERING COLLEGE,BANDA": st("rec-banda", "RECB", "Rajkiya Engineering College, Banda", "Banda"),
  "RAJKIYA ENGINEERING COLLEGE,BIJNOR": st("rec-bijnor", "RECBJ", "Rajkiya Engineering College, Bijnor", "Bijnor"),
  "RAJKIYA ENGINEERING COLLEGE,KANNAUJ": st("rec-kannauj", "RECK", "Rajkiya Engineering College, Kannauj", "Kannauj"),
  "RAJKIYA ENGINEERING COLLEGE,MAINPURI": st("rec-mainpuri", "RECM", "Rajkiya Engineering College, Mainpuri", "Mainpuri"),
  "RAJKIYA ENGINEERING COLLEGE,SONEBHADRA": st("rec-sonbhadra", "RECS", "Rajkiya Engineering College, Sonbhadra", "Sonbhadra"),
  "Bharat Ratna Baba Saheb Bhim Rao Ambedkar Rajkiya Engineering College, Pratapgarh": st("rec-pratapgarh", "RECP", "Rajkiya Engineering College, Pratapgarh", "Pratapgarh"),
  "Bharat Ratna Sardar Vallabhbhai Patel Rajkiya Engineering College, Basti": st("rec-basti", "RECBS", "Rajkiya Engineering College, Basti", "Basti"),
  "Samrat Ashok Rajkiya Engineering College, Mirzapur": st("rec-mirzapur", "RECMZ", "Rajkiya Engineering College, Mirzapur", "Mirzapur"),
  "Maa Pateshwari Devi Rajkiya Engineering College, Gonda": st("rec-gonda", "RECG", "Rajkiya Engineering College, Gonda", "Gonda"),
  "Lucknow University, Lucknow": st("lucknow-university", "LU", "University of Lucknow (engineering)", "Lucknow"),
  "D. D. U. Gorakhpur University, Gorakhpur": st("ddu-gorakhpur", "DDU", "DDU Gorakhpur University (engineering)", "Gorakhpur"),
  "Bundelkhand University, Jhansi": st("bundelkhand-university", "BUJ", "Bundelkhand University (engineering)", "Jhansi"),
  "M. J. P. Ruhelkhand University, Bareilly": st("mjpru-bareilly", "MJPRU", "MJP Rohilkhand University (engineering)", "Bareilly"),
  "Ch. Charan Singh University Campus (SCRIET) Meerut": st("scriet-meerut", "SCRIET", "SCRIET, CCS University campus", "Meerut"),
  "Dr. Shakuntala Misra National Rehabilitation University, Lucknow": st("dsmnru-lucknow", "DSMNRU", "Dr. Shakuntala Misra University", "Lucknow"),
  "Dr. Bhim Rao Ambedkar University, Agra": st("dbrau-agra", "DBRAU", "Dr. Bhimrao Ambedkar University (engineering)", "Agra"),
  "Dr. Rammanohar Lohia Avadh University, Ayodhya": st("rmlau-ayodhya", "RMLAU", "Dr. RML Avadh University (engineering)", "Ayodhya"),
  "Khwaja Moinuddin Chishti Language University, Lucknow": st("kmclu-lucknow", "KMCLU", "KMC Language University (engineering)", "Lucknow"),
  "Veer Bahadur Singh Purvanchal University, Jaunpur": st("vbspu-jaunpur", "VBSPU", "VBS Purvanchal University (engineering)", "Jaunpur"),
  "Sardar Vallabhbhai Patel University of Agriculture & Technology, Meerut": st("svpuat-meerut", "SVPUAT", "SVP University of Agriculture and Technology", "Meerut"),
  // Private AKTU colleges
  "NOIDA INSTITUTE OF ENGG. & TECHNOLOGY,GAUTAM BUDDH NAGAR": pv("niet-greater-noida", "NIET", "Noida Institute of Engineering and Technology (NIET)", "Greater Noida"),
  "PRANVEER SINGH INSTITUTE OF TECHNOLOGY,KANPUR": pv("psit-kanpur", "PSIT", "Pranveer Singh Institute of Technology (PSIT)", "Kanpur"),
  "MEERUT INSTITUTE OF ENGINEERING & TECHNOLOGY,MEERUT": pv("miet-meerut", "MIET", "Meerut Institute of Engineering and Technology (MIET)", "Meerut"),
  "MEERUT INSTITUTE OF TECHNOLOGY,MEERUT": pv("mit-meerut", "MITM", "Meerut Institute of Technology", "Meerut"),
  "I.I.M.T. ENGG. COLLEGE,MEERUT": pv("iimt-meerut", "IIMTM", "IIMT Engineering College, Meerut", "Meerut"),
  "BHARAT INSTITUTE OF TECHNOLOGY,MEERUT": pv("bit-meerut", "BITM", "Bharat Institute of Technology", "Meerut"),
  "BABU BANARASI DAS INSTITUTE OF TECHNOLOGY AND MANAGEMENT, LUCKNOW": pv("bbditm-lucknow", "BBDITM", "BBD Institute of Technology and Management", "Lucknow"),
  "BABU BANARASI DAS NORTHERN INDIA INSTITUTE OF TECHNOLOGY,LUCKNOW": pv("bbdniit-lucknow", "BBDNIIT", "BBD Northern India Institute of Technology", "Lucknow"),
  "SHRI RAM SWAROOP MEMORIAL COLLEGE OF ENGG. & MANAGEMENT,LUCKNOW": pv("srmcem-lucknow", "SRMCEM", "Shri Ramswaroop Memorial College of Engineering (SRMCEM)", "Lucknow"),
  "AMBALIKA INSTITUTE OF MANAGEMENT & TECHNOLOGY,LUCKNOW": pv("aimt-lucknow", "AIMT", "Ambalika Institute of Management and Technology", "Lucknow"),
  "ABES INSTITUTE OF TECHNOLOGY,GHAZIABAD": pv("abesit-ghaziabad", "ABESIT", "ABES Institute of Technology", "Ghaziabad"),
  "I.M.S. ENGINEERING COLLEGE,GHAZIABAD": pv("imsec-ghaziabad", "IMSEC", "IMS Engineering College", "Ghaziabad"),
  "RAJ KUMAR GOEL INSTT. OF TECHNOLOGY,GHAZIABAD": pv("rkgit-ghaziabad", "RKGIT", "Raj Kumar Goel Institute of Technology", "Ghaziabad"),
  "INDERPRASTHA ENGG. COLLEGE,GHAZIABAD": pv("ipec-ghaziabad", "IPEC", "Inderprastha Engineering College", "Ghaziabad"),
  "BABU BANARSI DAS INSTITUTE OF TECH.,GHAZIABAD": pv("bbdit-ghaziabad", "BBDIT", "Babu Banarasi Das Institute of Technology", "Ghaziabad"),
  "NITRA TECHNICAL CAMPUS,GHAZIABAD": pv("nitra-ghaziabad", "NITRA", "NITRA Technical Campus", "Ghaziabad"),
  "I.T.S. ENGG.COLLEGE,GAUTAM BUDDH NAGAR": pv("its-greater-noida", "ITSEC", "ITS Engineering College", "Greater Noida"),
  "IIMT COLLEGE OF ENGINEERING,GAUTAM BUDDH NAGAR": pv("iimt-greater-noida", "IIMTGN", "IIMT College of Engineering", "Greater Noida"),
  "KCC INSTITUTE OF TECHNOLOGY & MANAGEMENT,GAUTAM BUDDH NAGAR": pv("kccitm-greater-noida", "KCCITM", "KCC Institute of Technology and Management", "Greater Noida"),
  "DRONACHARYA GROUP OF INSTITUTIONS,GAUTAM BUDDH NAGAR": pv("dronacharya-greater-noida", "DGI", "Dronacharya Group of Institutions", "Greater Noida"),
  "LLOYD INSTITUTE OF ENGINEERING AND TECHNOLOGY": pv("liet-greater-noida", "LIET", "Lloyd Institute of Engineering and Technology", "Greater Noida"),
  "I.E.C. COLLEGE OF ENGINEERING & TECHNOLOGY,GAUTAM BUDDH NAGAR": pv("iec-greater-noida", "IEC", "IEC College of Engineering and Technology", "Greater Noida"),
  "ACCURATE INSTITUTE OF MANAGEMENT & TECHNOLOGY,GAUTAM BUDDH NAGAR": pv("accurate-greater-noida", "ACC", "Accurate Institute of Management and Technology", "Greater Noida"),
  "MANGALMAY INSTITUTE OF MANAGEMENT AND TECHNOLOGY,GAUTAM BUDDH NAGAR": pv("mangalmay-greater-noida", "MIMT", "Mangalmay Institute of Management and Technology", "Greater Noida"),
  "UNITED COLLEGE OF ENGINEERING & RESEARCH,ALLAHABAD": pv("ucer-prayagraj", "UCER", "United College of Engineering and Research", "Prayagraj"),
  "UNITED COLLEGE OF ENGINEERING & RESEARCH,GREATER NOIDA,GAUTAM BUDDH NAGAR": pv("ucer-greater-noida", "UCERGN", "United College of Engineering and Research, Greater Noida", "Greater Noida"),
  "UNITED INSTITUTE OF TECHNOLOGY,ALLAHABAD": pv("uit-prayagraj", "UIT", "United Institute of Technology", "Prayagraj"),
  "SHRI RAMMURTI SMARAK COLLEGE OF ENGG AND TECHNOLOGY,BAREILLY": pv("srms-bareilly", "SRMS", "SRMS College of Engineering and Technology", "Bareilly"),
  "RAJA BALWANT SINGH ENGINEERING TECHNICAL CAMPUS,AGRA": pv("rbs-agra", "RBS", "RBS Engineering Technical Campus", "Agra"),
  "HINDUSTAN COLLEGE OF SCIENCE & TECHNOLOGY,MATHURA": pv("hcst-mathura", "HCST", "Hindustan College of Science and Technology", "Mathura"),
  "B.S.A. COLLEGE OF ENGINEERING & TECHNOLOGY,MATHURA": pv("bsacet-mathura", "BSACET", "BSA College of Engineering and Technology", "Mathura"),
  "G.L.BAJAJ GROUP OF INSTITUTIONS,MATHURA": pv("glbajaj-mathura", "GLBM", "GL Bajaj Group of Institutions, Mathura", "Mathura"),
  "MORADABAD INSTITUTE OF TECHNOLOGY,MORADABAD": pv("mit-moradabad", "MITMB", "Moradabad Institute of Technology", "Moradabad"),
  "KANPUR INSTITUTE OF TECHNOLOGY,KANPUR": pv("kit-kanpur", "KITK", "Kanpur Institute of Technology", "Kanpur"),
  "BUDDHA INSTITUTE OF TECHNOLOGY,GORAKHPUR": pv("bit-gorakhpur", "BITG", "Buddha Institute of Technology", "Gorakhpur"),
  "INSTITUTE OF TECHNOLOGY & MANAGEMENT,GORAKHPUR": pv("itm-gorakhpur", "ITMG", "Institute of Technology and Management", "Gorakhpur"),
  "ASHOKA INSTITUTE OF TECHNOLOGY & MANAGEMENT,VARANASI": pv("ashoka-varanasi", "AITMV", "Ashoka Institute of Technology and Management", "Varanasi"),
  "KASHI INSTITUTE OF TECHNOLOGY,VARANASI": pv("kashi-varanasi", "KITV", "Kashi Institute of Technology", "Varanasi"),
  "S R GROUP OF INSTITUTIONS (COLLEGE OF SCIENCE AND ENGINEERING),JHANSI": pv("srgi-jhansi", "SRGI", "SR Group of Institutions", "Jhansi"),
};

function csv(file) {
  const [head, ...body] = fs.readFileSync(data(file), "utf8").trim().split("\n")
    .map((l) => [...l.matchAll(/("(?:[^"]|"")*"|[^,]*)(?:,|$)/g)].map((m) => m[1].replace(/^"|"$/g, "").replace(/""/g, '"')).slice(0, -1));
  return body.map((r) => Object.fromEntries(head.map((h, i) => [h, r[i]])));
}

// Short branch group used by the predictor filters; null = not one we offer.
function branchOf(program) {
  const p = program.toLowerCase().replace(/lntel/g, "intel");
  if (/electrical/.test(p)) return "EEE";
  if (/electronic/.test(p)) return /instrumentation/.test(p) && !/communication/.test(p) ? null : "ECE";
  if (/artificial intel|data science|machine learning|aiml/.test(p)) return "AIDS";
  if (/mathematics (and|&) computing/.test(p)) return "MnC";
  if (/computer|cyber security/.test(p)) return "CSE";
  if (/information technology/.test(p)) return "IT";
  if (/mechanical/.test(p)) return "Mechanical";
  if (/civil/.test(p)) return "Civil";
  if (/chemical (engineering|technology)/.test(p)) return "Chemical";
  return null;
}

const colleges = new Map(), rows = new Map(), skipped = new Map(), fail = [];
const slugOf = (v, admission) => {
  if (typeof v === "string") return v;
  colleges.set(v[0], [...v, admission]);
  return v[0];
};
const flat = (s) => s.toLowerCase().replace(/[\s,]/g, "");
const jnames = Object.keys(JOSAA).sort((a, b) => b.length - a.length);

for (const r of csv("josaa-2026-round5.csv")) {
  if (!/\(4 Years/.test(r["Academic Program Name"]) || /Design\)$/.test(r["Academic Program Name"])) continue;
  const branch = branchOf(r["Academic Program Name"]);
  if (!branch) continue;
  const name = jnames.find((n) => flat(r.Institute).startsWith(flat(n)));
  if (!name) { skipped.set(r.Institute, 1); continue; }
  if (!/^\d+(\.0)?$/.test(r["Closing Rank"])) { fail.push(r); continue; } // preparatory ranks, e.g. "123P"
  const program = r["Academic Program Name"].replace(/\s*\(4 Years.*$/, "").replace(/^B\.\s?Tech\.? in /, "").replace(/\blnte/g, "Inte").replace("Intelligenece", "Intelligence").replace(/\(\s+/g, "(").replace(/\s+\)/g, ")").replace(/\s+/g, " ").trim();
  const row = { c: "josaa", slug: slugOf(JOSAA[name], J), program, branch, quota: r.Quota, seat: r["Seat Type"], g: /female/i.test(r.Gender) ? "F" : "G",
    round: 5, open: parseInt(r["Opening Rank"], 10) || "", close: parseInt(r["Closing Rank"], 10) };
  const key = [row.slug, program, row.quota, row.seat, row.g].join("|");
  if (rows.has(key)) throw new Error("Duplicate " + key);
  rows.set(key, row);
}

// UPTAC. Rounds 1 to 4 are for students who passed class 12 in UP or whose parents are domiciled there (saved as HS).
// The special round also takes students from other states (saved as AI). Ranks are JEE Main CRL for every category.
// For rounds 1 to 4 we keep the last rank admitted in any of them, because later rounds list only new allotments.
const CAT = { OP: "OPEN", BC: "OBC-NCL", EWS: "EWS", SC: "SC", ST: "ST" };
const unames = new Map(Object.entries(UPTAC).map(([k, v]) => [flat(k), v]));
const seen = new Set();
for (const r of csv("uptac-2026.csv")) {
  if (/integrated/i.test(r.Branch)) continue;
  const branch = branchOf(r.Branch), v = unames.get(flat(r.Institute));
  if (!v || !branch) continue;
  seen.add(flat(r.Institute));
  const cat = r.Category.slice(0, -2), special = r.Round === "6";
  const program = r.Branch.replace(/\s*\(Shift I\)/, "").replace(/&/g, "and").replace("Engg.", "Engineering").replace("Techonology", "Technology").replace("Twining", "Twinning")
    .replace(/And/g, "and").replace("Engineering(", "Engineering (").replace(/^DATA SCIENCE$/, "Data Science").replace(/^CYBER SECURITY$/, "Cyber Security").replace(/\s+/g, " ").trim();
  const row = { c: "uptac", slug: slugOf(v, U), program, branch, quota: special ? "AI" : "HS", seat: CAT[cat], g: r.Category.endsWith("GL") || r["Seat Gender"] === "WOMEN" ? "F" : "G",
    round: Number(r.Round), open: Number(r["Opening Rank"]) || "", close: Number(r["Closing Rank"]) };
  if (!row.seat || !row.close) throw new Error(JSON.stringify(r));
  const key = [row.slug, program, row.quota, row.seat, row.g].join("|"), old = rows.get(key);
  if (!old) rows.set(key, row);
  else { old.open = Math.min(old.open, row.open); if (row.close > old.close) { old.close = row.close; old.round = row.round; } }
}
for (const k of Object.keys(UPTAC)) if (!seen.has(flat(k))) console.log("No UPTAC rows for", k);

const q = (v) => `'${String(v).replace(/'/g, "''")}'`;
const list = [...rows.values()];
const programs = [...new Set(list.map((r) => `${r.program}|${r.branch}`))];
const pid = new Map(programs.map((p, i) => [p, i + 1]));
const courses = (slug) => `'{${[...new Set(list.filter((r) => r.slug === slug).map((r) => r.branch))].slice(0, 6).map((b) => `"B.Tech ${{ AIDS: "AI", EEE: "EE", MnC: "Maths & Computing" }[b] ?? b}"`).join(",")}}'`;
const KNOWN = { IIIT: "Computing-focused institute", GFTI: "Centrally funded technical institute", State: "Government institution in UPTAC counselling", Private: "Private college in UPTAC counselling" };

const sql = `-- GENERATED by scripts/build-cutoffs-2026.mjs. Run after seed-cutoffs-2025.sql. Safe to run again.
-- JoSAA 2026 round 5 (final) and UPTAC 2026-27, from the official opening and closing rank reports.
begin;

insert into public.colleges (slug, short_code, name, type, city, state, admission, known_for, courses) values
${[...colleges.values()].map(([slug, code, name, type, city, state, adm]) => `(${[slug, code, name, type, city, state, adm, KNOWN[type]].map(q).join(",")},${courses(slug)})`).join(",\n")}
on conflict (slug) do nothing;

update public.colleges set admission = 'JEE Main / KIET''s own admission (left UPTAC in 2026)', known_for = 'Deemed university in Delhi NCR' where slug = 'kiet-ghaziabad';
update public.colleges set admission = 'Check with the college (not in the UPTAC 2026 list)' where slug = 'jss-noida';

-- 2026 replaces every older row, except HBTU and MMMUT: they run their own counselling, so their 2025 ranks stay.
delete from public.cutoffs where not (year = 2025 and round > 1 and college_id in (select id from public.colleges where slug in ('hbtu-kanpur', 'mmmut-gorakhpur')));

with p as (
  select ord as id, split_part(line, '|', 1) as program, split_part(line, '|', 2) as branch
  from regexp_split_to_table(${q(programs.join("\n"))}, E'\\n') with ordinality as t(line, ord)
), r as (
  select string_to_array(line, '|') as v from regexp_split_to_table($d$${list.map((r) => [r.c === "josaa" ? "J" : "U", r.slug, pid.get(`${r.program}|${r.branch}`), r.quota, r.seat, r.g, r.round, r.open, r.close].join("|")).join("\n")}$d$, E'\\n') as line
)
insert into public.cutoffs (counselling, college_id, program, branch, quota, seat_type, gender, year, round, opening_rank, closing_rank, is_sample, source)
select case v[1] when 'J' then 'josaa' else 'uptac' end, c.id, p.program, p.branch, v[4], v[5],
  case v[6] when 'F' then 'Female-only' else 'Gender-Neutral' end, 2026, v[7]::int, nullif(v[8], '')::int, v[9]::int, false,
  case v[1] when 'J' then 'JoSAA 2026 round 5 (official report)' else 'UPTAC 2026-27 (official report)' end
from r join p on p.id = v[3]::int join public.colleges c on c.slug = v[2];

commit;

select counselling, year, count(*) as rows, count(distinct college_id) as colleges from public.cutoffs group by 1, 2 order by 1, 2;
`;
fs.writeFileSync(path.join(root, "supabase", "seed-cutoffs-2026.sql"), sql);
const n = (c) => list.filter((r) => r.c === c);
console.log(`${colleges.size} new colleges; JoSAA ${n("josaa").length} rows, ${new Set(n("josaa").map((r) => r.slug)).size} colleges; UPTAC ${n("uptac").length} rows, ${new Set(n("uptac").map((r) => r.slug)).size} colleges; ${(sql.length / 1024).toFixed(0)} KB`);
console.log("Skipped institutes:", [...skipped.keys()]);
console.log("Skipped ranks:", fail.length, fail.slice(0, 2).map((r) => r["Closing Rank"]));
if (process.argv.includes("--programs")) console.log(programs.join("\n"));
