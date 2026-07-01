import { NextRequest, NextResponse } from "next/server";
import { deleteShortlist } from "@/lib/store";

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  deleteShortlist(id);
  return NextResponse.json({ ok: true });
}
