export interface Finding {
  id: string;
  location: string;
  severity: "Critical" | "Major" | "Minor" | "Cosmetic";
  note: string;
  narrative: string;
  timestamp: string;
}

export interface Session {
  id: string;
  propertyAddress: string;
  inspectorName: string;
  clientName: string;
  findings: Finding[];
  finalized: boolean;
  createdAt: string;
  listeners: Set<(finding: Finding) => void>;
}

const sessions = new Map<string, Session>();

export function getSession(id: string): Session | undefined {
  return sessions.get(id);
}

export function createSession(data: { propertyAddress: string; inspectorName: string; clientName: string }): Session {
  const { v4 } = require("uuid");
  const session: Session = {
    id: v4(),
    ...data,
    findings: [],
    finalized: false,
    createdAt: new Date().toISOString(),
    listeners: new Set(),
  };
  sessions.set(session.id, session);
  return session;
}

export function addFinding(sessionId: string, finding: Finding): boolean {
  const session = sessions.get(sessionId);
  if (!session || session.finalized) return false;
  session.findings.push(finding);
  session.listeners.forEach((cb) => cb(finding));
  return true;
}

export function finalizeSession(sessionId: string): boolean {
  const session = sessions.get(sessionId);
  if (!session) return false;
  session.finalized = true;
  return true;
}

export function subscribe(sessionId: string, cb: (finding: Finding) => void): () => void {
  const session = sessions.get(sessionId);
  if (!session) return () => {};
  session.listeners.add(cb);
  return () => session.listeners.delete(cb);
}
