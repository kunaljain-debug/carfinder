import { NextResponse } from "next/server";
import { getAllCars } from "@/lib/scoring";

export async function GET() {
  return NextResponse.json({ cars: getAllCars() });
}
