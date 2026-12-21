"use client";
import { useState } from "react";
import { Sparkles, Loader2, Target, BrainCircuit, Wrench, CalendarCheck } from "lucide-react";
import Navbar from "@/components/Navbar";
import PageShell from "@/components/PageShell";

interface CareerFitResult { role:string; reason:string; skills:string; roadmap:string; }

export default function CareerFitPage() {
  const [strengths,  setStrengths]  = useState("");
  const [interests,  setInterests]  = useState("");
  const [experience, setExperience] = useState("");
  const [loading,    setLoading]    = useState(false);
  const [result,     setResult]     = useState<CareerFitResult|null>(null);
  const [error,      setError]      = useState("");

  const generate = async () => {
    if (!strengths.trim()||!interests.trim()||!experience.trim()) { setError("Please fill all three fields."); return; }
    setError(""); setLoading(true); setResult(null);
    try {
      const res = await fetch("/api/career-fit",{
        method:"POST",headers:{"Content-Type":"application/json"},
        body:JSON.stringify({strengths,interests,experience}),
      });
      const d = await res.json();
      if (!res.ok){setError(d.error??"Analysis failed.");return;}
      setResult(d);
    } catch { setError("Network error — ensure the ML backend is running."); }
    finally   { setLoading(false); }
  };

  return (
    <PageShell>
    <div className="page-root">
      <div className="page-grid"/>
      <div className="fixed top-0 left-1/2 -translate-x-1/2 w-[600px] h-[280px] bg-cyan-900/[0.1] rounded-full blur-[100px] pointer-events-none z-0"/>
      <Navbar/>
      <main className="z10 pt-28 pb-20 px-4 sm:px-6 max-w-2xl mx-auto">
        <div className="mb-10">
          <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-white/30 mb-2">DeBERTa-v3 · Zero-Shot NLI Classification</p>
          <h1 className="text-3xl md:text-4xl font-bold text-white tracking-tight mb-2"
            style={{ fontFamily: "var(--font-display)", letterSpacing: "-0.03em" }}>Psychometric Fit</h1>
          <p className="text-zinc-500 text-[14px]">Our NLI model maps your personality traits and interests to the best-aligned career path.</p>
        </div>

        <div className="s2j-card p-6 space-y-4 mb-5">
          {[
            { label:"Your Strengths",  value:strengths,  setter:setStrengths,  ph:"e.g., Problem solving, Creativity, Mathematical thinking…" },
            { label:"Your Interests",  value:interests,  setter:setInterests,  ph:"e.g., AI, Cybersecurity, Web Development, Finance…" },
            { label:"Past Experience", value:experience, setter:setExperience, ph:"e.g., Built ML model, Developed e-commerce website…" },
          ].map(({label,value,setter,ph})=>(
            <div key={label}>
              <label className="text-[11px] font-semibold uppercase tracking-widest text-zinc-500 block mb-2">{label}</label>
              <textarea value={value} onChange={e=>setter(e.target.value)} placeholder={ph} rows={2} className="s2j-input resize-none"/>
            </div>
          ))}

          {error && <p className="text-[13px] text-red-400 text-center bg-red-500/[0.08] border border-red-500/20 px-4 py-2.5 rounded-xl">{error}</p>}

          <button onClick={generate} disabled={loading} className="btn-primary w-full">
            {loading ? <><Loader2 className="w-4 h-4 animate-spin"/>Analyzing personality…</> : <><Sparkles className="w-4 h-4"/>Find My Best Career Role</>}
          </button>        </div>

        {result && (
          <div className="space-y-4 s2j-result-enter">
            <div className="s2j-card p-6 text-center" style={{borderColor:"rgba(34,211,238,0.2)"}}>
              <div className="flex items-center justify-center gap-2 mb-2">
                <Target className="w-4 h-4 text-cyan-400"/>
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-cyan-400">Best Career Role</p>
              </div>
              <h2 className="text-[1.6rem] sm:text-[2rem] font-bold text-white mb-3">{result.role}</h2>
              <p className="text-[14px] text-zinc-400 leading-relaxed max-w-md mx-auto">{result.reason}</p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="s2j-card p-4">
                <div className="flex items-center gap-2 mb-2"><BrainCircuit className="w-3.5 h-3.5 text-violet-400"/><span className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500">Why This Fits</span></div>
                <p className="text-[13px] text-zinc-300 leading-relaxed">{result.reason}</p>
              </div>
              <div className="s2j-card p-4">
                <div className="flex items-center gap-2 mb-2"><Wrench className="w-3.5 h-3.5 text-amber-400"/><span className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500">Skills to Develop</span></div>
                <p className="text-[13px] text-zinc-200 font-medium">{result.skills}</p>
              </div>
            </div>

            {result.roadmap && (
              <div className="s2j-card p-5">
                <div className="flex items-center gap-2 mb-4"><CalendarCheck className="w-3.5 h-3.5 text-cyan-400"/><span className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500">30-Day Roadmap</span></div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {result.roadmap.split("\n").map((line,i)=>(
                    <div key={i} className="flex items-start gap-2 p-3 rounded-xl border border-white/[0.07] bg-white/[0.02]">
                      <span className="shrink-0 w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold"
                        style={{background:"rgba(217,119,6,0.1)",color:"var(--accent-hi)"}}>{i+1}</span>
                      <p className="text-[12.5px] text-zinc-300 leading-snug">{line.replace(/^Week \d+:\s*/i,"")}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
        <p className="text-center text-[11px] text-zinc-700 mt-8">Powered by cross-encoder/nli-deberta-v3-small · Student2Job</p>
      </main>
    </div>
    </PageShell>
  );
}
