// Import official JoSAA (or UPTAC) opening/closing ranks into Supabase.
//
// 1. Download the round-wise "Opening and Closing Ranks" table from the official JoSAA website
//    for the year and round you want, and save it as CSV with these columns (header row required):
//    Institute,Academic Program Name,Quota,Seat Type,Gender,Opening Rank,Closing Rank
// 2. Make sure each institute exists in the `colleges` table. Add an alias below if the JoSAA
//    name differs from the name in your database.
// 3. Run:  node scripts/import-josaa.mjs path/to/round5.csv 2026 5
//    For UPTAC data in the same column format, add "uptac":  node scripts/import-josaa.mjs uptac.csv 2026 7 uptac
//    (UPTAC quotas must be HS for UP home state or AI for all India.)
//
// Needs NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in your environment (.env.local).
// Older rows of the same counselling are replaced for every college in the file. Sample rows (is_sample = true) are removed.

import fs from "node:fs";
import { createClient } from "@supabase/supabase-js";

const [file, yearArg, roundArg, counsellingArg = "josaa"] = process.argv.slice(2);
if (!file || !yearArg || !roundArg) {
  console.error("Usage: node scripts/import-josaa.mjs <file.csv> <year> <round> [josaa|uptac]");
  process.exit(1);
}
const year = Number(yearArg), round = Number(roundArg);
const counselling = counsellingArg === "uptac" ? "uptac" : "josaa";
const source = `${counselling === "uptac" ? "UPTAC" : "JoSAA"} ${year} round ${round} (official, imported)`;

// Load .env.local if present
for (const f of [".env.local", ".env"]) {
  if (!fs.existsSync(f)) continue;
  for (const line of fs.readFileSync(f, "utf8").split("\n")) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
}

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } });

// JoSAA institute name -> your colleges.name, when they differ
const ALIASES = {
  "National Institute of Technology, Tiruchirappalli": "NIT Tiruchirappalli",
  "National Institute of Technology Karnataka, Surathkal": "NIT Karnataka, Surathkal",
  "National Institute of Technology, Warangal": "NIT Warangal",
  "National Institute of Technology Calicut": "NIT Calicut",
  "Motilal Nehru National Institute of Technology Allahabad": "MNNIT Allahabad",
  "Malaviya National Institute of Technology Jaipur": "MNIT Jaipur",
  "National Institute of Technology, Rourkela": "NIT Rourkela",
  "Visvesvaraya National Institute of Technology, Nagpur": "VNIT Nagpur",
  "National Institute of Technology, Kurukshetra": "NIT Kurukshetra",
  "National Institute of Technology Durgapur": "NIT Durgapur",
  "Dr. B R Ambedkar National Institute of Technology, Jalandhar": "NIT Jalandhar",
  "National Institute of Technology Patna": "NIT Patna",
  "National Institute of Technology Hamirpur": "NIT Hamirpur",
  "National Institute of Technology, Srinagar": "NIT Srinagar",
  "Indian Institute of Information Technology, Allahabad": "IIIT Allahabad",
  "Indian Institute of Information Technology Lucknow": "IIIT Lucknow",
  "Indian Institute of Technology Bombay": "IIT Bombay",
  "Indian Institute of Technology Delhi": "IIT Delhi",
  "Indian Institute of Technology Madras": "IIT Madras",
  "Indian Institute of Technology Kharagpur": "IIT Kharagpur",
};

// Map long program names to short branch labels used by the predictor filters
function branchOf(program) {
  const p = program.toLowerCase();
  if (/artificial intelligence|data science|machine learning/.test(p)) return "AIDS";
  if (p.includes("mathematics and computing")) return "MnC";
  if (p.includes("computer science")) return "CSE";
  if (p.includes("information technology")) return "IT";
  if (p.includes("electronics and communication")) return "ECE";
  if (p.includes("electrical")) return "EEE";
  if (p.includes("mechanical")) return "Mechanical";
  if (p.includes("civil")) return "Civil";
  if (p.includes("chemical")) return "Chemical";
  return program.split("(")[0].trim().slice(0, 40);
}

function parseCsv(text) {
  const rows = [];
  let row = [], cell = "", q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (c === '"') q = false;
      else cell += c;
    } else if (c === '"') q = true;
    else if (c === ",") { row.push(cell); cell = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(cell); cell = "";
      if (row.some((x) => x.trim())) rows.push(row);
      row = [];
    } else cell += c;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows;
}

const [header, ...data] = parseCsv(fs.readFileSync(file, "utf8"));
const col = (name) => header.findIndex((h) => h.trim().toLowerCase() === name.toLowerCase());
const idx = {
  inst: col("Institute"), prog: col("Academic Program Name"), quota: col("Quota"), seat: col("Seat Type"),
  gender: col("Gender"), open: col("Opening Rank"), close: col("Closing Rank"),
};
if (Object.values(idx).some((i) => i < 0)) {
  console.error("CSV header must include: Institute, Academic Program Name, Quota, Seat Type, Gender, Opening Rank, Closing Rank");
  process.exit(1);
}

const { data: colleges, error: cErr } = await supabase.from("colleges").select("id, name");
if (cErr) throw cErr;
const byName = new Map(colleges.map((c) => [c.name.toLowerCase(), c.id]));

const missing = new Set();
const rows = [];
for (const r of data) {
  const inst = r[idx.inst].trim();
  const id = byName.get((ALIASES[inst] ?? inst).toLowerCase());
  if (!id) { missing.add(inst); continue; }
  const closing = parseInt(String(r[idx.close]).replace(/[^\d]/g, ""), 10);
  if (!closing) continue; // skips preparatory ranks like "123P"
  const gender = /female/i.test(r[idx.gender]) ? "Female-only" : "Gender-Neutral";
  rows.push({
    counselling, source, college_id: id, program: r[idx.prog].trim(), branch: branchOf(r[idx.prog]), quota: r[idx.quota].trim(),
    seat_type: r[idx.seat].trim(), gender, year, round,
    opening_rank: parseInt(String(r[idx.open]).replace(/[^\d]/g, ""), 10) || null, closing_rank: closing, is_sample: false,
  });
}

await supabase.from("cutoffs").delete().eq("is_sample", true);
// The site keeps one year per college, so these rows replace whatever each imported college had.
await supabase.from("cutoffs").delete().eq("counselling", counselling).in("college_id", [...new Set(rows.map((r) => r.college_id))]);
for (let i = 0; i < rows.length; i += 500) {
  const { error } = await supabase.from("cutoffs").insert(rows.slice(i, i + 500));
  if (error) { console.error(error); process.exit(1); }
}
console.log(`Imported ${rows.length} ${counselling} cut-off rows for ${year} round ${round}.`);
if (missing.size) console.log(`Skipped ${missing.size} institutes not in your colleges table:\n- ` + [...missing].slice(0, 30).join("\n- "));
