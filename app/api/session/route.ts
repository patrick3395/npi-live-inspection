import { NextRequest, NextResponse } from "next/server";
import { createSession, getSession } from "@/lib/store";

export async function POST(req: NextRequest) {
  const body = await req.json();
  const session = createSession({
    propertyAddress: body.propertyAddress || "Unknown",
    inspectorName: body.inspectorName || "Inspector",
    clientName: body.clientName || "Client",
  });
  return NextResponse.json({
    sessionId: session.id,
    inspectUrl: `/inspect/${session.id}`,
    clientUrl: `/live/${session.id}`,
  });
}

export async function GET(req: NextRequest) {
  const id = req.nextUrl.searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });
  const session = getSession(id);
  if (!session) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const { listeners, ...data } = session as any;
  return NextResponse.json(data);
}
