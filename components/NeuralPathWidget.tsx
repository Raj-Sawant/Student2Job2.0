"use client";
import { useState } from "react";
import { Loader2 } from "lucide-react";
import AppLogo from "./AppLogo";

export default function NeuralPathWidget() {
  const [input,   setInput]   = useState("");
  const [result,  setResult]  = useState("");
  const [loading, setLoading] = useState(false);

  const run = async () => {
    if (!input.trim()) return;
    setLoading(true); setResult("");
    try {
      const res = await fetch("/api/career-fit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ strengths: input, interests: input, experience: input }),
      });
      const d = await res.json();
      if (res.ok) setResult(`${d.role} — ${d.reason?.slice(0, 180) ?? ""}…`);
      else setResult("Could not generate — ensure the ML backend is running on port 8000.");
    } catch {
      setResult("Connection error. Run: cd ml-backend && python -m uvicorn main:app --port 8000");
    } finally { setLoading(false); }
  };

  return (
    <div className="w-full">
      <div
        className="w-full rounded-xl overflow-hidden"
        style={{
          background: "rgba(20,20,22,0.96)",
          border: "1px solid rgba(255,255,255,0.075)",
          boxShadow: "0 0 0 1px rgba(0,0,0,0.3), 0 20px 48px -16px rgba(0,0,0,0.5)",
          backdropFilter: "blur(24px)",
        }}
      >
        {/* Header */}
        <div className="flex items-center gap-3 border-b"
          style={{ padding: "12px 16px", borderColor: "rgba(255,255,255,0.055)" }}>
          <div className="relative shrink-0">
            <AppLogo size={30} className="relative" />
          </div>
          <div className="flex-1 min-w-0 text-left">
            <p className="text-[14px] font-semibold leading-tight"
              style={{ color: "var(--text-primary)", fontFamily: "var(--font-display)", letterSpacing: "-0.02em" }}>
              Neural Path Generator
            </p>
            <p className="text-[11px] mt-0.5" style={{ color: "var(--text-muted)" }}>
              Powered by ML models — no API key needed
            </p>
          </div>
          {/* Live badge */}
          <div className="flex items-center gap-1.5 rounded-full shrink-0"
            style={{ padding: "3px 10px", border: "1px solid rgba(217,119,6,0.18)", background: "rgba(217,119,6,0.06)" }}>
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
            <span className="text-[10px] font-semibold tracking-wider" style={{ color: "rgba(245,158,11,0.8)" }}>LIVE</span>
          </div>
        </div>

        {/* Input */}
        <div style={{ padding: "12px 16px" }}>
          <div className="flex gap-2.5">
            <span className="text-[16px] mt-0.5 select-none shrink-0 leading-none" style={{ color: "var(--accent-hi)" }}>›</span>
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); run(); } }}
              placeholder="Input your skills, major, and interests (e.g., Python, Data Structures, Finance)…"
              rows={2}
              className="flex-1 bg-transparent text-[13.5px] focus:outline-none resize-none leading-relaxed"
              style={{ color: "var(--text-primary)", fontFamily: "var(--font-body)" }}
            />
          </div>
          {result && (
            <div className="mt-3 rounded-lg text-[12.5px] leading-relaxed"
              style={{ padding: "9px 12px", border: "1px solid rgba(217,119,6,0.14)", background: "rgba(217,119,6,0.05)", color: "rgba(245,158,11,0.75)" }}>
              {result}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t"
          style={{ padding: "9px 16px", background: "rgba(255,255,255,0.01)", borderColor: "rgba(255,255,255,0.045)" }}>
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-medium uppercase tracking-[0.12em]" style={{ color: "var(--text-muted)" }}>Model</span>
            <span className="text-[11px] font-mono" style={{ color: "var(--text-muted)" }}>TF-IDF · Cosine</span>
          </div>
          <button
            onClick={run}
            disabled={loading || !input.trim()}
            className="flex items-center gap-2 rounded-lg text-[13px] font-semibold disabled:opacity-35 disabled:cursor-not-allowed"
            style={{
              padding: "7px 16px",
              background: "var(--accent-hi)",
              color: "#0d0d0f",
              fontFamily: "var(--font-display)",
              transition: "background 130ms var(--ease-out), transform 110ms var(--ease-out)",
            }}
          >
            {loading
              ? <><Loader2 className="w-3.5 h-3.5 animate-spin" />Generating…</>
              : <>Generate Path</>}
          </button>
        </div>
      </div>
    </div>
  );
}
