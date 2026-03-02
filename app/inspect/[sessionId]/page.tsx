"use client";
import { useState, useEffect, useRef } from "react";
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

const LOCATIONS = ["Roof", "Exterior", "Foundation", "Attic", "Electrical", "Plumbing", "HVAC", "Kitchen", "Bathroom", "Bedroom", "Living Room", "Garage", "Basement", "Crawl Space", "Other"];

interface Finding {
  id: string; location: string; severity: string; note: string; narrative: string; timestamp: string;
}

export default function InspectPage() {
  const { sessionId } = useParams<{ sessionId: string }>();
  const [findings, setFindings] = useState<Finding[]>([]);
  const [location, setLocation] = useState("Roof");
  const [severity, setSeverity] = useState<string>("Major");
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [session, setSession] = useState<any>(null);
  const [listening, setListening] = useState(false);
  const [copied, setCopied] = useState(false);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    fetch(`/api/session?id=${sessionId}`).then(r => r.json()).then(setSession);
    const es = new EventSource(`/api/stream/${sessionId}`);
    es.onmessage = (e) => {
      const finding = JSON.parse(e.data);
      setFindings(prev => {
        if (prev.find(f => f.id === finding.id)) return prev;
        return [...prev, finding];
      });
    };
    return () => es.close();
  }, [sessionId]);

  async function addFinding() {
    if (!note.trim()) return;
    setSubmitting(true);
    await fetch("/api/finding", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sessionId, location, severity, note }),
    });
    setNote("");
    setSubmitting(false);
  }

  function toggleVoice() {
    if (!("webkitSpeechRecognition" in window || "SpeechRecognition" in window)) {
      alert("Speech recognition not supported in this browser");
      return;
    }
    if (listening && recognitionRef.current) {
      recognitionRef.current.stop();
      setListening(false);
      return;
    }
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    const recognition = new SR();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.onresult = (e: any) => {
      setNote(prev => prev + (prev ? " " : "") + e.results[0][0].transcript);
      setListening(false);
    };
    recognition.onerror = () => setListening(false);
    recognition.onend = () => setListening(false);
    recognitionRef.current = recognition;
    recognition.start();
    setListening(true);
  }

  async function finalize() {
    if (!confirm("Finalize this inspection? No more findings can be added.")) return;
    await fetch("/api/finalize", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sessionId }),
    });
    window.location.href = `/report/${sessionId}`;
  }

  const clientUrl = typeof window !== "undefined" ? `${window.location.origin}/live/${sessionId}` : "";

  return (
    <div className="max-w-2xl mx-auto p-4 pb-80">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-blue-900">🔍 Inspector Dashboard</h1>
        {session && <p className="text-gray-500 text-sm mt-1">{session.propertyAddress} • {session.inspectorName}</p>}
        <div className="mt-2 flex items-center gap-2">
          <input readOnly value={clientUrl} className="flex-1 text-xs bg-gray-100 rounded px-2 py-1 border" />
          <button onClick={() => { navigator.clipboard.writeText(clientUrl); setCopied(true); setTimeout(() => setCopied(false), 2000); }} className="text-xs bg-green-600 text-white px-3 py-1 rounded hover:bg-green-700">
            {copied ? "✅ Copied!" : "📋 Copy Client Link"}
          </button>
        </div>
      </div>

      {/* Findings list */}
      <div className="space-y-3 mb-6">
        {findings.map(f => (
          <div key={f.id} className={`border-l-4 rounded-lg p-4 ${SEVERITY_COLORS[f.severity]}`}>
            <div className="flex items-center gap-2 mb-1">
              <span className={`text-xs text-white px-2 py-0.5 rounded-full ${SEVERITY_BADGES[f.severity]}`}>{f.severity}</span>
              <span className="font-semibold text-sm">{f.location}</span>
              <span className="text-xs opacity-60 ml-auto">{new Date(f.timestamp).toLocaleTimeString()}</span>
            </div>
            <p className="text-sm">{f.narrative}</p>
          </div>
        ))}
        {findings.length === 0 && <p className="text-gray-400 text-center py-8">No findings yet. Add one below.</p>}
      </div>

      {/* Add finding form - fixed bottom on mobile */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t shadow-lg p-4">
        <div className="max-w-2xl mx-auto">
          <div className="flex gap-2 mb-2">
            <select value={location} onChange={e => setLocation(e.target.value)} className="border rounded-lg px-3 py-2 text-sm flex-1">
              {LOCATIONS.map(l => <option key={l}>{l}</option>)}
            </select>
            <select value={severity} onChange={e => setSeverity(e.target.value)} className="border rounded-lg px-3 py-2 text-sm">
              {["Critical", "Major", "Minor", "Cosmetic"].map(s => <option key={s}>{s}</option>)}
            </select>
          </div>
          <div className="flex gap-2">
            <input
              value={note}
              onChange={e => setNote(e.target.value)}
              onKeyDown={e => e.key === "Enter" && addFinding()}
              placeholder="Describe finding..."
              className="flex-1 border rounded-lg px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
            />
            <button onClick={toggleVoice} className={`px-3 rounded-lg border ${listening ? "bg-red-100 border-red-400" : "hover:bg-gray-100"}`}>
              {listening ? "⏹️" : "🎤"}
            </button>
            <button onClick={addFinding} disabled={submitting || !note.trim()} className="bg-blue-600 text-white px-4 rounded-lg font-semibold hover:bg-blue-700 disabled:opacity-50">
              {submitting ? "..." : "Add"}
            </button>
          </div>
          <div className="flex justify-between mt-2">
            <span className="text-xs text-gray-400">{findings.length} finding{findings.length !== 1 ? "s" : ""}</span>
            <button onClick={finalize} className="text-xs text-red-600 hover:underline">Finalize Inspection →</button>
          </div>
        </div>
      </div>
    </div>
  );
}
