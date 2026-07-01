import { NextRequest, NextResponse } from "next/server";
import { getAllShortlists, saveShortlist } from "@/lib/store";
import { SavedShortlist } from "@/lib/types";

export async function GET() {
  return NextResponse.json({ shortlists: getAllShortlists() });
}

export async function POST(req: NextRequest) {
  const body = (await req.json()) as Omit<SavedShortlist, "id" | "createdAt">;

  if (!body.name || !Array.isArray(body.carIds) || body.carIds.length === 0) {
    return NextResponse.json({ error: "Name and at least one car are required" }, { status: 400 });
  }

  const item: SavedShortlist = {
    id: `sl_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    name: body.name,
    createdAt: new Date().toISOString(),
    preferences: body.preferences,
    carIds: body.carIds,
  };

  saveShortlist(item);
  return NextResponse.json({ shortlist: item }, { status: 201 });
}
