# NPI Live Inspection Feed

Real-time inspection reporting app with AI-generated narratives. Built for Noble Property Inspections.

## What It Does

1. **Inspector** starts a session (property address, name, client) → gets a dashboard
2. **Inspector** adds findings: pick location, severity, type a note (or use voice 🎤)
3. **Claude AI** instantly generates a professional narrative paragraph for each finding
4. **Client** gets a shareable live URL — watches findings appear in real time via SSE
5. **Finalize** → generates a printable report, organized by severity

## How To Run

```bash
cd npi-live-inspection
npm install
ANTHROPIC_API_KEY=your-key npm run dev
# Open http://localhost:3000
```

## Architecture

- **Next.js 14** App Router + TypeScript + Tailwind CSS
- **SSE** (Server-Sent Events) for real-time push to client view
- **In-memory Map** for session storage (resets on cold start/redeploy)
- **Claude API** (claude-sonnet-4-20250514) for narrative generation
- **Web Speech API** for voice input on supported browsers

## Routes

| Route | Purpose |
|-------|---------|
| `/` | Start new inspection session |
| `/inspect/[id]` | Inspector dashboard (add findings, copy client link) |
| `/live/[id]` | Client live view (shareable, no auth) |
| `/report/[id]` | Finalized printable report |

## Production Changes Needed

- Replace in-memory Map with Vercel KV, Redis, or a database
- Add authentication for inspectors
- Add image upload for findings
- Add Vercel deployment config
- Rate limit the Claude API calls
