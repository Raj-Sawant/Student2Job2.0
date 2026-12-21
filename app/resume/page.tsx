"use client";
import { useState, useRef } from "react";
import { UploadCloud, FileText, Sparkles, Check, ArrowUpCircle, Loader2, Star } from "lucide-react";
import Navbar from "@/components/Navbar";
import PageShell from "@/components/PageShell";

interface ResumeResult {
  skills: string[]; strengths: string[]; improvements: string[];
  roles: string[]; score: number; summary?: string;
}

export default function ResumePage() {
  const [file,    setFile]    = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [result,  setResult]  = useState<ResumeResult | null>(null);
  const [error,   setError]   = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const pick = (f: File) => {
    if (f.type !== "application/pdf") { setError("Only PDF files accepted."); return; }
    if (f.size > 5 * 1024 * 1024)    { setError("Max 5 MB."); return; }
    setFile(f); setError(""); setResult(null);
  };

  const analyze = async () => {
    if (!file) { setError("Upload your resume (PDF) first."); return; }
    setLoading(true); setError(""); setResult(null);
    const fd = new FormData(); fd.append("resume", file);
    try {
      const res = await fetch("/api/analyze-resume", { method: "POST", body: fd });
      const d = await res.json();
      if (!res.ok) { setError(d.error ?? "Analysis failed."); return; }
      setResult(d);
    } catch { setError("Network error — ensure the ML backend is running."); }
    finally   { setLoading(false); }
  };

  const pct = result?.score ?? 0;
  const scoreColor = pct >= 75 ? "#f59e0b" : pct >= 50 ? "rgba(255,255,255,0.6)" : "#f87171";

  return (
    <PageShell>
    <div className="page-root">
      <div className="page-grid" />
      <div className="fixed top-0 left-1/2 -translate-x-1/2 w-[600px] h-[280px] bg-indigo-900/[0.05] rounded-full blur-[100px] pointer-events-none z-0" />
      <Navbar />

      <main className="z10 pt-28 pb-20 px-4 sm:px-6 max-w-3xl mx-auto">
        {/* Header */}
        <div className="mb-10">
          <p className="text-[11px] font-medium uppercase tracking-[0.14em] mb-2" style={{ color: "var(--text-muted)" }}>
            BART-Large-MNLI · Zero-Shot Classification
          </p>
          <h1 className="text-3xl md:text-4xl font-bold text-white tracking-tight mb-2"
            style={{ fontFamily: "var(--font-display)", letterSpacing: "-0.03em" }}>Resume Analyzer</h1>
          <p className="text-zinc-500 text-[14px]">
            Upload your resume (PDF) — AI extracts skills and classifies your best-fit roles instantly.
          </p>
        </div>

        {/* Upload card */}
        <div className="s2j-card p-6 mb-6">
          {/* Drop zone */}
          <label
            htmlFor="rf"
            className="flex flex-col items-center justify-center min-h-[160px] sm:h-44 rounded-xl border-2 border-dashed border-white/[0.1]
                       bg-white/[0.02] hover:bg-white/[0.04] hover:border-indigo-500/40 cursor-pointer group"
            style={{ transition: "background 160ms var(--ease-out), border-color 160ms var(--ease-out)" }}
            onDrop={e => { e.preventDefault(); const f = e.dataTransfer.files[0]; if (f) pick(f); }}
            onDragOver={e => e.preventDefault()}
          >
            <div className="w-12 h-12 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center
                            mb-3 group-hover:scale-105"
              style={{ transition: "transform 200ms var(--ease-out)" }}>
              <UploadCloud className="w-6 h-6 text-indigo-400" strokeWidth={1.5} />
            </div>
            <p className="text-[14px] text-zinc-300 font-medium mb-1">Click to upload or drag & drop</p>
            <p className="text-[12px] text-zinc-600">PDF only · Max 5 MB</p>
            <input ref={inputRef} id="rf" type="file" accept="application/pdf" className="hidden"
              onChange={e => { const f = e.target.files?.[0]; if (f) pick(f); }} />
            {file && (
              <div className="mt-3 flex items-center gap-2 px-3 py-1.5 rounded-full
                              bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-[12px]">
                <FileText className="w-3 h-3" /> {file.name}
              </div>
            )}
          </label>

          {error && <p className="mt-4 text-[13px] text-red-400 text-center bg-red-500/[0.08] border border-red-500/20 px-4 py-2.5 rounded-xl">{error}</p>}

          <button onClick={analyze} disabled={loading || !file}
            className="btn-primary w-full mt-4">
            {loading
              ? <><Loader2 className="w-4 h-4 animate-spin" /> Analyzing…</>
              : <><Sparkles className="w-4 h-4" /> Analyze Resume</>}
          </button>
        </div>

        {/* Result */}
        {result && (
          <div className="space-y-4 s2j-result-enter">
            {/* Score bar */}
            <div className="s2j-card p-5">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Star className="w-4 h-4 text-indigo-400" />
                  <span className="text-[15px] font-semibold text-white">Resume Score</span>
                </div>
                <span className="text-[22px] font-bold whitespace-nowrap" style={{ color: scoreColor }}>{pct}/100</span>
              </div>
              <div className="h-2 rounded-full bg-white/[0.06]">
                <div className="h-2 rounded-full s2j-score-bar-fill"
                  style={{ width: `${pct}%`, background: `linear-gradient(90deg,${scoreColor}70,${scoreColor})` }} />
              </div>
              {result.summary && <p className="text-[13px] text-zinc-400 mt-3 leading-relaxed">{result.summary}</p>}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {/* Skills */}
              <div className="s2j-card p-5">
                <p className="text-[10px] font-semibold uppercase tracking-widest text-zinc-500 mb-3">Extracted Skills</p>
                <div className="flex flex-wrap gap-2">
                  {result.skills.length ? result.skills.map(s => (
                    <span key={s} className="px-2.5 py-1 rounded-lg text-[12px] font-medium
                                             bg-indigo-500/10 border border-indigo-500/20 text-indigo-300">{s}</span>
                  )) : <span className="text-[13px] text-zinc-600">No common skills detected</span>}
                </div>
              </div>

              {/* Roles */}
              <div className="s2j-card p-5">
                <p className="text-[10px] font-semibold uppercase tracking-widest text-zinc-500 mb-3">Suggested Roles</p>
                <div className="space-y-2">
                  {result.roles.map((r, i) => (
                    <div key={r} className="flex items-center gap-2">
                      <span className="text-[11px] font-bold text-zinc-600 w-4">{i + 1}</span>
                      <span className="px-2.5 py-1 rounded-lg text-[12px] font-medium
                                       bg-violet-500/10 border border-violet-500/20 text-violet-300">{r}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Strengths */}
              <div className="s2j-card p-5">
                <p className="text-[10px] font-semibold uppercase tracking-widest text-zinc-500 mb-3">Strengths</p>
                <ul className="space-y-2">
                  {result.strengths.map(s => (
                    <li key={s} className="flex items-start gap-2 text-[13px] text-zinc-300">
                      <Check className="w-3.5 h-3.5 text-emerald-400 mt-0.5 shrink-0" /> {s}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Improvements */}
              <div className="s2j-card p-5">
                <p className="text-[10px] font-semibold uppercase tracking-widest text-zinc-500 mb-3">Improvements</p>
                <ul className="space-y-2">
                  {result.improvements.map(s => (
                    <li key={s} className="flex items-start gap-2 text-[13px] text-zinc-300">
                      <ArrowUpCircle className="w-3.5 h-3.5 text-amber-400 mt-0.5 shrink-0" /> {s}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}
        <p className="text-center text-[11px] text-zinc-700 mt-8">Powered by TF-IDF cosine similarity model · Student2Job</p>
      </main>
    </div>
    </PageShell>
  );
}
