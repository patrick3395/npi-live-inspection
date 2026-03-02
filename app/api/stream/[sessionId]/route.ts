import { NextRequest } from "next/server";
import { getSession, subscribe, type Finding } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest, { params }: { params: { sessionId: string } }) {
  const session = getSession(params.sessionId);
  if (!session) {
    return new Response("Session not found", { status: 404 });
  }

  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    start(controller) {
      // Send existing findings first
      for (const f of session.findings) {
        controller.enqueue(encoder.encode(`data: ${JSON.stringify(f)}\n\n`));
      }

      const unsubscribe = subscribe(params.sessionId, (finding: Finding) => {
        try {
          controller.enqueue(encoder.encode(`data: ${JSON.stringify(finding)}\n\n`));
        } catch {
          unsubscribe();
        }
      });

      // Keep alive
      const keepAlive = setInterval(() => {
        try {
          controller.enqueue(encoder.encode(`: keepalive\n\n`));
        } catch {
          clearInterval(keepAlive);
          unsubscribe();
        }
      }, 15000);

      req.signal.addEventListener("abort", () => {
        clearInterval(keepAlive);
        unsubscribe();
        try { controller.close(); } catch {}
      });
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    },
  });
}
