import { NextRequest, NextResponse } from "next/server";
import { recommend } from "@/lib/scoring";
import { Preferences } from "@/lib/types";

export async function POST(req: NextRequest) {
  const prefs = (await req.json()) as Preferences;

  if (
    typeof prefs.budgetMin !== "number" ||
    typeof prefs.budgetMax !== "number" ||
    prefs.budgetMax < prefs.budgetMin
  ) {
    return NextResponse.json({ error: "Invalid budget range" }, { status: 400 });
  }

  const results = recommend(prefs);
  return NextResponse.json({ results });
}
