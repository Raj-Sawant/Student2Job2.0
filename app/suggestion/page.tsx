"use client";
import { useState } from "react";
import { Code2, BarChart3, FolderGit2, Sparkles, Loader2, Crosshair, GraduationCap, Hammer, BookOpen, Map } from "lucide-react";
import Navbar from "@/components/Navbar";
import PageShell from "@/components/PageShell";

interface SuggestionResult { role:string; cgpa_msg:string; improve:string; courses:string; roadmap:string; }

export default function SuggestionPage() {
  const [skills,   setSkills]   = useState("");
  const [cgpa,     setCgpa]     = useState("");
  const [projects, setProjects] = useState("");
  const [loading,  setLoading]  = useState(false);
  const [result,   setResult]   = useState<SuggestionResult|null>(null);
  const [error,    setError]    = useState("");

  const generate = async () => {
    if (!skills.trim()||!cgpa.trim()||!projects.trim()) { setError("Please fill all fields."); return; }
    setError(""); setLoading(true); setResult(null);
    try {
      const res = await fetch("/api/ai-suggestion", {
        method:"POST", headers:{"Content-Type":"application/json"},
        body: JSON.stringify({ skills, cgpa: parseFloat(cgpa), projects }),
      });
      const d = await res.json();
      if (!res.ok) { setError(d.error??"Failed."); return; }
      setResult(d);
    } catch { setError("Network error — ensure the ML backend is running."); }
    finally   { setLoading(false); }
  };

  return (
    <PageShell>
    <div className="page-root">
      <div className="page-grid" />
      <div className="fixed top-0 left-1/2 -translate-x-1/2 w-[600px] h-[280px] bg-violet-900/[0.06] rounded-full blur-[100px] pointer-events-none z-0" />
      <Navbar />
      <main className="z10 pt-28 pb-20 px-4 sm:px-6 max-w-2xl mx-auto">
        <div className="mb-10">
          <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-white/30 mb-2">all-MiniLM-L6-v2 · Semantic Role Matching</p>
          <h1 className="text-3xl md:text-4xl font-bold text-white tracking-tight mb-2"
            style={{ fontFamily: "var(--font-display)", letterSpacing: "-0.03em" }}>Career Oracle</h1>
          <p className="text-zinc-500 text-[14px]">Describe your profile — our ML model semantically matches you to your best-fit career path.</p>
        </div>

        <div className="s2j-card p-6 space-y-4 mb-6">
          {[
            { icon:Code2,      label:"Your Skills",   value:skills,   setter:setSkills,   type:"input",    placeholder:"e.g., Python, Java, Machine Learning, React, SQL" },
            { icon:BarChart3,  label:"Current CGPA",  value:cgpa,     setter:setCgpa,     type:"number",   placeholder:"e.g., 8.5" },
            { icon:FolderGit2, label:"Key Projects",  value:projects, setter:setProjects, type:"textarea", placeholder:"e.g., Movie recommendation system, E-commerce app…" },
          ].map(({ icon:Icon, label, value, setter, type, placeholder }) => (
            <div key={label}>
              <label className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-widest text-zinc-500 mb-2">
                <Icon className="w-3.5 h-3.5 text-violet-400" /> {label}
              </label>
              {type==="textarea"
                ? <textarea value={value} onChange={e=>setter(e.target.value)} placeholder={placeholder} rows={3}
                    className="s2j-input resize-none" />
                : <input type={type} value={value} onChange={e=>setter(e.target.value)} placeholder={placeholder}
                    step={type==="number"?"0.01":undefined} min={type==="number"?"0":undefined} max={type==="number"?"10":undefined}
                    className="s2j-input" />
              }
            </div>
          ))}

          {error && <p className="text-[13px] text-red-400 text-center bg-red-500/[0.08] border border-red-500/20 px-4 py-2.5 rounded-xl">{error}</p>}

          <button onClick={generate} disabled={loading} className="btn-primary w-full">
            {loading ? <><Loader2 className="w-4 h-4 animate-spin"/>Analyzing…</> : <><Sparkles className="w-4 h-4"/>Generate AI Suggestion</>}
          </button>
        </div>

        {result && (
          <div className="space-y-4 s2j-result-enter">
            <div className="s2j-card p-6 text-center border-violet-500/25" style={{borderColor:"rgba(167,139,250,0.25)"}}>
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-violet-400 mb-2">Best Role Match</p>
              <h2 className="text-[clamp(1.4rem,5vw,2rem)] font-bold grad mb-2">{result.role}</h2>
              <p className="text-[14px] text-zinc-400">{result.cgpa_msg}</p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {[
                { icon:Crosshair,     color:"var(--text-secondary)", label:"Recommended Role",     value:result.role },
                { icon:GraduationCap, color:"var(--text-secondary)", label:"Academic Status",      value:result.cgpa_msg },
                { icon:Hammer,        color:"var(--text-secondary)", label:"Skills to Improve",    value:result.improve },
                { icon:BookOpen,      color:"var(--text-secondary)", label:"Recommended Courses",  value:result.courses },
              ].map(({ icon:Icon, color, label, value }) => (
                <div key={label} className="s2j-card p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0"
                      style={{ background:"rgba(255,255,255,0.05)", border:"1px solid rgba(255,255,255,0.08)" }}>
                      <Icon className="w-3.5 h-3.5" style={{color}} />
                    </span>
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500">{label}</span>
                  </div>
                  <p className="text-[13.5px] text-zinc-200 font-medium leading-snug">{value}</p>
                </div>
              ))}
            </div>

            {result.roadmap && (
              <div className="s2j-card p-5">
                <div className="flex items-center gap-2 mb-4">
                  <Map className="w-3.5 h-3.5 text-violet-400" />
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500">30-Day Roadmap</span>
                </div>
                <div className="space-y-2">
                  {result.roadmap.split("\n").map((line,i) => (
                    <div key={i} className="flex items-start gap-3">
                      <span className="shrink-0 w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold mt-0.5"
                        style={{background:"rgba(217,119,6,0.1)",color:"var(--accent-hi)"}}>{i+1}</span>
                      <p className="text-[13px] text-zinc-300 leading-snug">{line.replace(/^Week \d+:\s*/i,"")}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
        <p className="text-center text-[11px] text-zinc-700 mt-8">Powered by sentence-transformers/all-MiniLM-L6-v2 · Student2Job</p>
      </main>
    </div>
    </PageShell>
  );
}
