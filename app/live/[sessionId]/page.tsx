"use client";
import { useState, useEffect } from "react";
import { useParams } from "next/navigation";

const SEVERITY_COLORS: Record<string, string> = {
  Critical: "bg-red-100 border-red-500 text-red-900",
  Major: "bg-orange-100 border-orange-500 text-orange-900",
  Minor: "bg-yellow-100 border-yellow-500 text-yellow-900",
  Cosmetic: "bg-blue-100 border-blue-500 text-blue-900",
};

const SEVERITY_BADGES: Record<string, string> = {
  Critical: "bg-red-600",
  Major: "bg-orange-500",
  Minor: "bg-yellow-500",
  Cosmetic: "bg-blue-500",
};

interface Finding {
  id: string; location: string; severity: string; note: string; narrative: string; timestamp: string;
}

export default function LivePage() {
  const { sessionId } = useParams<{ sessionId: string }>();
  const [findings, setFindings] = useState<Finding[]>([]);
  const [session, setSession] = useState<any>(null);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    fetch(`/api/session?id=${sessionId}`).then(r => r.json()).then(setSession);
    const es = new EventSource(`/api/stream/${sessionId}`);
    es.onopen = () => setConnected(true);
    es.onmessage = (e) => {
      const finding = JSON.parse(e.data);
      setFindings(prev => {
        if (prev.find(f => f.id === finding.id)) return prev;
        return [...prev, finding];
      });
    };
    es.onerror = () => setConnected(false);
    return () => es.close();
  }, [sessionId]);

  const counts: Record<string, number> = {};
  findings.forEach(f => { counts[f.severity] = (counts[f.severity] || 0) + 1; });

  return (
    <div className="max-w-2xl mx-auto p-4">
      <div className="mb-6">
        <div className="flex items-center gap-2">
          <h1 className="text-2xl font-bold text-blue-900">📋 Live Inspection Feed</h1>
          <span className={`w-3 h-3 rounded-full ${connected ? "bg-green-500 animate-pulse" : "bg-red-500"}`} />
        </div>
        {session && (
          <div className="mt-2 text-sm text-gray-600">
            <p><strong>Property:</strong> {session.propertyAddress}</p>
            <p><strong>Inspector:</strong> {session.inspectorName} • <strong>Client:</strong> {session.clientName}</p>
          </div>
        )}
        {session?.finalized && (
          <a href={`/report/${sessionId}`} className="inline-block mt-2 bg-blue-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-blue-700">
            📄 View Final Report
          </a>
        )}
      </div>

      {/* Summary bar */}
      {findings.length > 0 && (
        <div className="flex gap-2 mb-4">
          {Object.entries(counts).map(([sev, count]) => (
            <span key={sev} className={`text-xs text-white px-3 py-1 rounded-full ${SEVERITY_BADGES[sev]}`}>
              {sev}: {count}
            </span>
          ))}
        </div>
      )}

      <div className="space-y-3">
        {findings.map((f, i) => (
          <div key={f.id} className={`border-l-4 rounded-lg p-4 ${SEVERITY_COLORS[f.severity]} animate-fadeIn`} style={{ animationDelay: `${i * 0.05}s` }}>
            <div className="flex items-center gap-2 mb-1">
              <span className={`text-xs text-white px-2 py-0.5 rounded-full ${SEVERITY_BADGES[f.severity]}`}>{f.severity}</span>
              <span className="font-semibold text-sm">{f.location}</span>
              <span className="text-xs opacity-60 ml-auto">{new Date(f.timestamp).toLocaleTimeString()}</span>
            </div>
            <p className="text-sm">{f.narrative}</p>
          </div>
        ))}
        {findings.length === 0 && (
          <div className="text-center py-16 text-gray-400">
            <p className="text-4xl mb-2">👀</p>
            <p>Waiting for inspector to add findings...</p>
            <p className="text-xs mt-1">This page updates automatically</p>
          </div>
        )}
      </div>
    </div>
  );
}
