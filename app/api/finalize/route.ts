import { NextRequest, NextResponse } from "next/server";
import { finalizeSession, getSession } from "@/lib/store";

export async function POST(req: NextRequest) {
  const { sessionId } = await req.json();
  const success = finalizeSession(sessionId);
  if (!success) return NextResponse.json({ error: "Session not found" }, { status: 404 });
  return NextResponse.json({ success: true, reportUrl: `/report/${sessionId}` });
}
