export type NavItem = { k: string; n: string; d: string; c: string; href: string };

export const NAV: { t: string; items: NavItem[] }[] = [
  { t: "Start here", items: [
    { k: "H", n: "Home", d: "Overview of everything", c: "#0a0a0a", href: "/" },
    { k: "P", n: "College predictor", d: "Colleges from your rank", c: "#2563eb", href: "/predictor" },
    { k: "D", n: "My dashboard", d: "Saved colleges and bookings", c: "#0a0a0a", href: "/dashboard" },
  ]},
  { t: "Explore", items: [
    { k: "C", n: "Colleges", d: "Govt, private, MBA / PGDM", c: "#0a0a0a", href: "/colleges" },
    { k: "T", n: "Trending degrees", d: "What students choose now", c: "#0a0a0a", href: "/degrees" },
    { k: "E", n: "Exams", d: "JEE, NEET, CUET, CAT, CLAT", c: "#0a0a0a", href: "/exams" },
  ]},
  { t: "Counselling", items: [
    { k: "J", n: "JoSAA", d: "IITs, NITs, IIITs, GFTIs", c: "#2563eb", href: "/counselling/josaa" },
    { k: "S", n: "CSAB", d: "NIT+ special rounds", c: "#2563eb", href: "/counselling/csab" },
    { k: "A", n: "AKTU / UPTAC", d: "UP B.Tech and MBA", c: "#2563eb", href: "/counselling/aktu" },
    { k: "N", n: "NEET UG", d: "MCC and state quota", c: "#2563eb", href: "/counselling/neet" },
  ]},
  { t: "Students", items: [
    { k: "G", n: "Communities", d: "Groups and seniors", c: "#0a0a0a", href: "/community" },
    { k: "W", n: "Jobs board", d: "Internships and fresher jobs", c: "#0a0a0a", href: "/jobs" },
    { k: "U", n: "News and updates", d: "Rounds, cut-offs, dates", c: "#0a0a0a", href: "/news" },
  ]},
  { t: "About", items: [
    { k: "i", n: "About us", d: "Who we are", c: "#0a0a0a", href: "/about" },
    { k: "?", n: "Help and contact", d: "FAQs, WhatsApp, email", c: "#0a0a0a", href: "/help" },
  ]},
];
