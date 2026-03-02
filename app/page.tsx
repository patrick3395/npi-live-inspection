"use client";
import { useState } from "react";

export default function Home() {
  const [sessionId, setSessionId] = useState("");
  const [address, setAddress] = useState("");
  const [inspector, setInspector] = useState("");
  const [clientName, setClientName] = useState("");
  const [creating, setCreating] = useState(false);

  async function createSession() {
    setCreating(true);
    const res = await fetch("/api/session", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ propertyAddress: address, inspectorName: inspector, clientName: clientName }),
    });
    const data = await res.json();
    setSessionId(data.sessionId);
    setCreating(false);
  }

  if (sessionId) {
    window.location.href = `/inspect/${sessionId}`;
    return <div className="flex items-center justify-center min-h-screen"><p className="text-lg">Redirecting...</p></div>;
  }

  return (
    <div className="max-w-lg mx-auto p-6 mt-12">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-blue-900">🏠 NPI Live Inspection</h1>
        <p className="text-gray-500 mt-2">Real-time inspection feed with AI-powered narratives</p>
      </div>
      <div className="bg-white rounded-xl shadow-lg p-6 space-y-4">
        <h2 className="text-xl font-semibold">Start New Inspection</h2>
        <input
          className="w-full border rounded-lg px-4 py-3 focus:ring-2 focus:ring-blue-500 outline-none"
          placeholder="Property Address"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
        />
        <input
          className="w-full border rounded-lg px-4 py-3 focus:ring-2 focus:ring-blue-500 outline-none"
          placeholder="Inspector Name"
          value={inspector}
          onChange={(e) => setInspector(e.target.value)}
        />
        <input
          className="w-full border rounded-lg px-4 py-3 focus:ring-2 focus:ring-blue-500 outline-none"
          placeholder="Client Name"
          value={clientName}
          onChange={(e) => setClientName(e.target.value)}
        />
        <button
          onClick={createSession}
          disabled={creating || !address}
          className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 disabled:opacity-50 transition"
        >
          {creating ? "Creating..." : "🚀 Start Inspection"}
        </button>
      </div>
    </div>
  );
}
