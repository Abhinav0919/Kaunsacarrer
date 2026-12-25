import { NextResponse, type NextRequest } from "next/server";
import { publicClient } from "@/lib/public-data";
import { BRANCHES, predict, SEAT_TYPES, type Counselling } from "@/lib/predict";

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const rank = Number(sp.get("rank"));
  if (!Number.isFinite(rank) || rank < 1 || rank > 5_000_000) {
    return NextResponse.json({ error: "Enter a valid rank" }, { status: 400 });
  }
  const seatType = sp.get("seat") ?? "OPEN";
  if (!(SEAT_TYPES as readonly string[]).includes(seatType)) {
    return NextResponse.json({ error: "Unknown category" }, { status: 400 });
  }
  const gender = sp.get("gender") === "Female-only" ? "Female-only" : "Gender-Neutral";
  const branches = sp.get("branches")?.split(",").filter((b) => (BRANCHES as readonly string[]).includes(b));
  const homeState = sp.get("state") ?? undefined;
  const counselling: Counselling = sp.get("c") === "uptac" ? "uptac" : "josaa";

  try {
    const rows = await predict(publicClient(), { counselling, rank, seatType, gender, homeState, branches });
    return NextResponse.json({ rows }, { headers: { "Cache-Control": "public, max-age=300, s-maxage=3600" } });
  } catch {
    return NextResponse.json({ error: "Could not load cut-offs" }, { status: 500 });
  }
}
