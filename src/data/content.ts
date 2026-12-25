// Editorial content that changes rarely. Move to the database (or a CMS) when editors need to update it themselves.

export type Degree = {
  slug: string; k: string; name: string; field: string; trend: "Hot" | "Rising" | "Steady";
  exam: string; duration: string; why: string; study: string[]; careers: string[]; perks: string[]; colleges: string;
  fit: { subject: "maths" | "biology" | "drawing" | "debating"; computer: boolean };
};

export const FIELD_COLORS: Record<string, [string, string]> = {
  Engineering: ["#2b59ff", "#dbe8ff"], Medicine: ["#e0452b", "#ffe0da"], Design: ["#b7337a", "#fbe0ee"],
  Law: ["#6a4fd8", "#ebe7ff"], Management: ["#c28a00", "#fff3c4"], Computing: ["#178a57", "#d4f5e3"],
};

export const DEGREES: Degree[] = [
  { slug: "mba", k: "MB", name: "MBA", field: "Management", trend: "Hot", exam: "CAT, MAT, CMAT, XAT, CUET PG", duration: "2 years",
    why: "Graduates in any subject move into management roles; Noida and Greater Noida have many options at different fees.", study: ["Marketing", "Finance", "HR and operations", "Business analytics"],
    careers: ["Sales and marketing manager", "Financial or business analyst", "HR, operations or consulting roles"], perks: ["Open to any graduate", "Big jump in role and pay", "Specialise in the second year"],
    colleges: "Amity Business School Noida, GNIOT MBA (AKTU), JSS Noida, Sharda University", fit: { subject: "debating", computer: false } },
  { slug: "pgdm", k: "PG", name: "PGDM", field: "Management", trend: "Hot", exam: "CAT, XAT, CMAT, MAT, GMAT", duration: "2 years",
    why: "An AICTE-approved diploma treated like an MBA, with a syllabus that institutes update often.", study: ["Marketing", "Finance", "Business analytics", "Live projects"],
    careers: ["Product and brand roles", "Banking and fintech", "Consulting and analytics"], perks: ["Industry-led syllabus", "Dual specialisations", "Strong NCR recruiter base"],
    colleges: "GIMS (GNIOT), GL Bajaj IMR, BIMTECH, Jaipuria Noida, IILM, Lloyd", fit: { subject: "debating", computer: false } },
  { slug: "btech-cse-ai", k: "AI", name: "B.Tech CSE (AI & ML)", field: "Engineering", trend: "Hot", exam: "JEE Main / Advanced", duration: "4 years",
    why: "The most asked-for branch; AI skills are needed in almost every company.", study: ["Programming", "Data structures", "Machine learning", "Maths for AI"],
    careers: ["Software or ML engineer", "Data scientist", "Product roles, research or MS abroad"], perks: ["Highest placement demand on most campuses", "Remote and global roles", "Many startup options"],
    colleges: "IIT Bombay, IIT Delhi, NIT Trichy, IIIT Hyderabad", fit: { subject: "maths", computer: true } },
  { slug: "btech-ece-vlsi", k: "VL", name: "B.Tech ECE (VLSI)", field: "Engineering", trend: "Rising", exam: "JEE Main / Advanced", duration: "4 years",
    why: "Chip design and manufacturing are growing in India.", study: ["Circuits", "Digital design", "VLSI", "Signals"],
    careers: ["Chip design engineer", "Embedded engineer", "Software roles too"], perks: ["Core and software options", "Path to M.Tech and R&D", "Growing semiconductor jobs"],
    colleges: "IIT Madras, NIT Warangal, BITS Pilani", fit: { subject: "maths", computer: true } },
  { slug: "btech-data-science", k: "DS", name: "B.Tech Data Science", field: "Engineering", trend: "Rising", exam: "JEE Main, state CETs", duration: "4 years",
    why: "Every company now needs people who can read data.", study: ["Statistics", "Python", "Databases", "Machine learning"],
    careers: ["Data analyst", "Data engineer", "Business analyst"], perks: ["Work in any industry", "Strong maths and coding base", "Good fit for fintech"],
    colleges: "IIT Madras BS, IIIT Allahabad, VIT Vellore", fit: { subject: "maths", computer: true } },
  { slug: "mbbs", k: "MB", name: "MBBS", field: "Medicine", trend: "Steady", exam: "NEET UG", duration: "5.5 years",
    why: "A respected lifelong career with clear specialisation paths.", study: ["Anatomy", "Physiology", "Pharmacology", "Clinical rotations"],
    careers: ["Doctor in government or private hospitals", "Specialist after NEET PG", "Research and public health"], perks: ["Job security", "Social respect", "Many specialisations"],
    colleges: "AIIMS New Delhi, MAMC Delhi, CMC Vellore, KGMU Lucknow", fit: { subject: "biology", computer: false } },
  { slug: "bsc-nursing", k: "NS", name: "B.Sc Nursing", field: "Medicine", trend: "Rising", exam: "NEET UG / state exams", duration: "4 years",
    why: "Strong demand for trained nurses in India and abroad.", study: ["Anatomy", "Nursing care", "Community health", "Clinical practice"],
    careers: ["Staff nurse", "Nurse educator", "Work abroad after licensing"], perks: ["Quick entry into hospitals", "Global demand", "Clear specialisation path"],
    colleges: "AIIMS, CMC Vellore, PGIMER", fit: { subject: "biology", computer: false } },
  { slug: "bdes-ux", k: "UX", name: "B.Des (Product / UX)", field: "Design", trend: "Rising", exam: "UCEED, NID DAT", duration: "4 years",
    why: "Apps and products need people who design how they feel to use.", study: ["Drawing and form", "User research", "Interaction design", "Prototyping"],
    careers: ["UI/UX designer", "Product designer", "Design researcher"], perks: ["Portfolio matters more than marks", "Freelance and studio options", "Creative daily work"],
    colleges: "IIT Bombay IDC, NID Ahmedabad, IIT Guwahati", fit: { subject: "drawing", computer: true } },
  { slug: "ba-llb", k: "LL", name: "BA LLB (Hons)", field: "Law", trend: "Steady", exam: "CLAT, AILET", duration: "5 years",
    why: "Top law schools place students in big law firms.", study: ["Constitution", "Contracts", "Criminal law", "Moot courts"],
    careers: ["Corporate lawyer", "Litigation", "Judiciary or policy"], perks: ["Strong placements at NLUs", "Many career paths", "Sharp reasoning skills"],
    colleges: "NLSIU Bengaluru, NALSAR, NLU Delhi", fit: { subject: "debating", computer: false } },
  { slug: "ipm", k: "IP", name: "BBA + MBA (IPM)", field: "Management", trend: "Rising", exam: "IPMAT", duration: "5 years",
    why: "An IIM degree straight after Class 12.", study: ["Economics", "Maths", "Marketing", "Finance"],
    careers: ["Consulting", "Finance", "Marketing and product"], perks: ["Skip the CAT gap year", "IIM brand", "Strong corporate network"],
    colleges: "IIM Indore, IIM Rohtak, IIM Ranchi", fit: { subject: "maths", computer: false } },
  { slug: "bca", k: "CA", name: "BCA", field: "Computing", trend: "Steady", exam: "CUET / college tests", duration: "3–4 years",
    why: "A lower-cost route into software jobs.", study: ["Programming", "Web development", "Databases", "Networks"],
    careers: ["Software developer", "Web developer", "IT support"], perks: ["Lower fees", "Pairs well with MCA", "Internships from year two"],
    colleges: "Christ University, Symbiosis, state universities", fit: { subject: "maths", computer: true } },
];

export type Exam = {
  slug: string; k: string; name: string; stream: string; months: number[]; when: string; body: string; subjects: string; eligibility: string;
  what: string; path: string[]; opens: string; next: { href: string; label: string };
};

export const STREAM_COLORS: Record<string, [string, string]> = {
  Engineering: ["#2b59ff", "#dbe8ff"], Medical: ["#e0452b", "#ffe0da"], Design: ["#b7337a", "#fbe0ee"], Law: ["#6a4fd8", "#ebe7ff"], "General / Management": ["#c28a00", "#fff3c4"],
};

// Usual months only. Always confirm dates on the official website.
export const EXAMS: Exam[] = [
  { slug: "jee-main", k: "JM", name: "JEE Main", stream: "Engineering", months: [0, 3], when: "January and April", body: "NTA", subjects: "Physics, Chemistry, Maths", eligibility: "Class 12 with PCM",
    what: "The national engineering exam. Its rank is used for NITs, IIITs and GFTIs, and to qualify for JEE Advanced.", path: ["JEE Main", "Result", "JoSAA / CSAB", "NIT, IIIT, GFTI"],
    opens: "NITs, IIITs, GFTIs, and many state colleges through AKTU and other state counselling", next: { href: "/predictor", label: "Predict my college" } },
  { slug: "jee-advanced", k: "JA", name: "JEE Advanced", stream: "Engineering", months: [4], when: "May or June", body: "One of the IITs, by turn", subjects: "Physics, Chemistry, Maths", eligibility: "Top JEE Main qualifiers",
    what: "The exam for admission to the IITs.", path: ["JEE Advanced", "Result", "JoSAA", "IIT"], opens: "All IITs, plus some other institutes that use its rank", next: { href: "/counselling/josaa", label: "JoSAA counselling" } },
  { slug: "bitsat", k: "BT", name: "BITSAT", stream: "Engineering", months: [4, 5], when: "May and June", body: "BITS Pilani", subjects: "Physics, Chemistry, Maths or Biology, English, Reasoning", eligibility: "Class 12 with PCM or PCB",
    what: "Admission test for BITS Pilani, Goa and Hyderabad campuses.", path: ["BITSAT", "Score", "BITS iteration", "BITS campus"], opens: "BITS Pilani, Goa and Hyderabad", next: { href: "/colleges", label: "See colleges" } },
  { slug: "neet-ug", k: "NE", name: "NEET UG", stream: "Medical", months: [4], when: "May", body: "NTA", subjects: "Physics, Chemistry, Biology", eligibility: "Class 12 with PCB",
    what: "The single exam for MBBS, BDS and many other medical courses across India.", path: ["NEET UG", "Result", "MCC / state counselling", "Medical college"],
    opens: "MBBS and BDS at AIIMS, government and private colleges, and nursing in many institutes", next: { href: "/counselling/neet", label: "NEET counselling" } },
  { slug: "uceed", k: "UC", name: "UCEED", stream: "Design", months: [0], when: "January", body: "IIT Bombay", subjects: "Visualisation, design sense, drawing", eligibility: "Class 12, any stream",
    what: "Design entrance for B.Des at IIT Bombay, IIT Delhi, IIT Guwahati, IIT Hyderabad and others.", path: ["UCEED", "Rank", "Institute process", "IIT design"], opens: "B.Des at several IITs and other institutes", next: { href: "/degrees", label: "About B.Des" } },
  { slug: "nid-dat", k: "ND", name: "NID DAT", stream: "Design", months: [11, 0], when: "December or January", body: "NID", subjects: "Design aptitude test and studio round", eligibility: "Class 12, any stream",
    what: "Entrance for B.Des at NID Ahmedabad and other NIDs.", path: ["DAT prelims", "DAT mains", "Result", "NID"], opens: "NID Ahmedabad and other NID campuses", next: { href: "/degrees", label: "About B.Des" } },
  { slug: "clat", k: "CL", name: "CLAT", stream: "Law", months: [11], when: "December", body: "Consortium of NLUs", subjects: "English, GK, legal and logical reasoning, maths", eligibility: "Class 12, any stream",
    what: "Entrance for 5-year law degrees at most National Law Universities.", path: ["CLAT", "Rank", "Consortium counselling", "NLU"], opens: "NLSIU, NALSAR, WBNUJS and other NLUs", next: { href: "/degrees", label: "About BA LLB" } },
  { slug: "cuet-ug", k: "CU", name: "CUET UG", stream: "General / Management", months: [4], when: "May", body: "NTA", subjects: "Domain subjects, language, general test", eligibility: "Class 12, any stream",
    what: "Used by central universities like Delhi University and many others for UG admissions.", path: ["CUET UG", "Score", "University admission", "College"], opens: "Delhi University, BHU, JNU and many other universities", next: { href: "/colleges", label: "See colleges" } },
  { slug: "ipmat", k: "IP", name: "IPMAT", stream: "General / Management", months: [4], when: "May", body: "IIM Indore", subjects: "Quantitative ability, verbal ability", eligibility: "Class 12, any stream",
    what: "Entrance for the 5-year integrated BBA + MBA at IIM Indore and others.", path: ["IPMAT", "Score", "Interview", "IIM"], opens: "IIM Indore, IIM Ranchi and others", next: { href: "/degrees", label: "About IPM" } },
  { slug: "cat", k: "CT", name: "CAT", stream: "General / Management", months: [10], when: "November", body: "One of the IIMs, by turn", subjects: "Verbal ability, data interpretation and logical reasoning, quantitative ability", eligibility: "Graduation with 50% (45% for SC, ST, PwD); final-year students can apply",
    what: "The main MBA entrance. IIMs and most top PGDM schools, including many in Noida and Greater Noida, use CAT scores.", path: ["CAT", "Shortlist", "Written test / GD-PI", "MBA or PGDM seat"],
    opens: "IIMs, BIMTECH, Jaipuria, GIMS, GL Bajaj IMR and most PGDM schools", next: { href: "/colleges?type=Management", label: "See MBA and PGDM colleges" } },
  { slug: "xat", k: "XT", name: "XAT", stream: "General / Management", months: [0], when: "January", body: "XLRI Jamshedpur", subjects: "Decision making, verbal ability, quantitative ability, general knowledge", eligibility: "Graduation in any subject",
    what: "XLRI's MBA entrance, accepted by many private B-schools.", path: ["XAT", "Shortlist", "GD-PI", "MBA or PGDM seat"],
    opens: "XLRI and many PGDM schools", next: { href: "/colleges?type=Management", label: "See MBA and PGDM colleges" } },
  { slug: "cmat", k: "CM", name: "CMAT", stream: "General / Management", months: [0], when: "January or February", body: "NTA", subjects: "Quantitative techniques, logical reasoning, language, general awareness, innovation and entrepreneurship", eligibility: "Graduation in any subject",
    what: "A national MBA test run by NTA, accepted by AICTE-approved PGDM and MBA colleges.", path: ["CMAT", "Apply to colleges", "GD-PI", "MBA or PGDM seat"],
    opens: "AICTE-approved MBA and PGDM colleges", next: { href: "/colleges?type=Management", label: "See MBA and PGDM colleges" } },
  { slug: "mat", k: "MT", name: "MAT", stream: "General / Management", months: [1, 4, 8, 11], when: "Several sessions a year", body: "AIMA", subjects: "Language, maths, data analysis, reasoning, Indian and global environment", eligibility: "Graduation in any subject",
    what: "A flexible MBA test held several times a year, popular for Noida and Greater Noida PGDM schools.", path: ["MAT", "Apply to colleges", "GD-PI", "MBA or PGDM seat"],
    opens: "Many private MBA and PGDM colleges", next: { href: "/colleges?type=Management", label: "See MBA and PGDM colleges" } },
  { slug: "cuet-pg", k: "CP", name: "CUET PG", stream: "General / Management", months: [2], when: "March", body: "NTA", subjects: "Domain test chosen by the programme", eligibility: "Graduation in any subject",
    what: "Used for central university PG seats, and for AKTU MBA seats through UPTAC counselling.", path: ["CUET PG", "Result", "UPTAC (for AKTU MBA)", "MBA seat"],
    opens: "AKTU MBA colleges in UP through UPTAC, and central universities", next: { href: "/counselling/aktu", label: "AKTU / UPTAC counselling" } },
];

export const FAQS: { topic: string; q: string; a: string }[] = [
  { topic: "Counselling", q: "When will my counsellor call me?", a: "Within 24 hours of booking, on the number you signed up with. You also get a WhatsApp message." },
  { topic: "Payments", q: "What is your refund policy?", a: "The refund terms of your plan are given to you before you pay. To ask about a refund, message us on WhatsApp or email us." },
  { topic: "Payments", q: "Which payment methods can I use?", a: "UPI, debit and credit cards and net banking, through Razorpay." },
  { topic: "Account", q: "I did not get the OTP.", a: "Wait 30 seconds and tap Resend. Check that the number is correct and has signal." },
  { topic: "Predictor", q: "How accurate is the college predictor?", a: "It uses official closing ranks from the last JoSAA and UPTAC counselling. Cut-offs change every year, so treat results as estimates." },
  { topic: "Counselling", q: "Can I change my counselling plan?", a: "Yes. Message us on WhatsApp and we will move you to the plan you need." },
  { topic: "Account", q: "How do I delete my account?", a: "Write to us from your registered number or email and we will delete your data." },
];

export const REPORT_CHECKLIST = ["JEE Main scorecard", "Class 10 and 12 marksheets", "Category certificate", "Aadhaar card", "Passport photos", "Medical certificate"];
