import { NextRequest, NextResponse } from "next/server";
import { addFinding, getSession } from "@/lib/store";
import Anthropic from "@anthropic-ai/sdk";
import { v4 } from "uuid";

const anthropic = new Anthropic();

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { sessionId, location, severity, note } = body;

  const session = getSession(sessionId);
  if (!session) return NextResponse.json({ error: "Session not found" }, { status: 404 });
  if (session.finalized) return NextResponse.json({ error: "Session finalized" }, { status: 400 });

  // Generate narrative via Claude
  let narrative = "";
  try {
    const msg = await anthropic.messages.create({
      model: "claude-sonnet-4-20250514",
      max_tokens: 300,
      messages: [
        {
          role: "user",
          content: `You are a professional home inspector writing a report. Write ONE concise professional paragraph (2-3 sentences) describing this finding. Be specific and actionable.\n\nLocation: ${location}\nSeverity: ${severity}\nObservation: ${note}\n\nWrite the paragraph only, no labels or headers.`,
        },
      ],
    });
    narrative = (msg.content[0] as any).text;
  } catch (e: any) {
    narrative = `${severity} finding at ${location}: ${note}`;
    console.error("Claude API error:", e.message);
  }

  const finding = {
    id: v4(),
    location,
    severity,
    note,
    narrative,
    timestamp: new Date().toISOString(),
  };

  addFinding(sessionId, finding);
  return NextResponse.json(finding);
}
