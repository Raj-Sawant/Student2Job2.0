"use client";
import { useState } from "react";
import { GraduationCap, Code2, ArrowRight, Loader2, CheckCircle2, TrendingUp, AlertTriangle, Building2, Target } from "lucide-react";
import Navbar from "@/components/Navbar";
import PageShell from "@/components/PageShell";

interface EResult { tier:string; message:string; companies:string[]; skill_gaps:string[]; color:string; cgpa:number; }

const THEME: Record<string,{border:string;bg:string;text:string;Icon:React.ElementType}> = {
  emerald:{ border:"rgba(255,255,255,0.1)",        bg:"rgba(255,255,255,0.04)",  text:"rgba(255,255,255,0.75)", Icon:CheckCircle2 },
  blue:   { border:"rgba(255,255,255,0.1)",        bg:"rgba(255,255,255,0.04)",  text:"rgba(255,255,255,0.75)", Icon:TrendingUp },
  indigo: { border:"rgba(255,255,255,0.1)",        bg:"rgba(255,255,255,0.04)",  text:"rgba(255,255,255,0.75)", Icon:TrendingUp },
  amber:  { border:"rgba(255,255,255,0.1)",        bg:"rgba(255,255,255,0.04)",  text:"#f59e0b",                 Icon:AlertTriangle },
  red:    { border:"rgba(248,113,113,0.25)",       bg:"rgba(248,113,113,0.1)",   text:"#f87171",                 Icon:AlertTriangle },
};

export default function EligibilityPage() {
  const [cgpa,    setCgpa]    = useState("");
  const [skills,  setSkills]  = useState("");
  const [loading, setLoading] = useState(false);
  const [result,  setResult]  = useState<EResult|null>(null);
  const [error,   setError]   = useState("");

  const check = async () => {
    const g = parseFloat(cgpa);
    if (!cgpa||!skills.trim())          { setError("Enter both CGPA and skills."); return; }
    if (isNaN(g)||g<0||g>10)            { setError("CGPA must be 0–10."); return; }
    setError(""); setLoading(true); setResult(null);
    try {
      const res = await fetch("/api/eligibility",{
        method:"POST",headers:{"Content-Type":"application/json"},
        body:JSON.stringify({cgpa:g,skills}),
      });
      const d = await res.json();
      if (!res.ok){setError(d.error??"Check failed.");return;}
      setResult(d);
    } catch { setError("Network error — ensure the ML backend is running."); }
    finally   { setLoading(false); }
  };

  const th = result ? (THEME[result.color]??THEME.indigo) : null;

  return (
    <PageShell>
    <div className="page-root">
      <div className="page-grid"/>
      <div className="fixed top-0 left-1/2 -translate-x-1/2 w-[600px] h-[280px] bg-emerald-900/[0.05] rounded-full blur-[100px] pointer-events-none z-0"/>
      <Navbar/>
      <main className="z10 pt-28 pb-20 px-4 sm:px-6 max-w-xl mx-auto">
        <div className="mb-10">
          <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-white/30 mb-2">Placement AI Core</p>
          <h1 className="text-3xl md:text-4xl font-bold text-white tracking-tight mb-2"
            style={{ fontFamily: "var(--font-display)", letterSpacing: "-0.03em" }}>Check Eligibility</h1>
          <p className="text-zinc-500 text-[14px]">AI-powered analysis of your candidacy for top-tier companies.</p>
        </div>

        <div className="s2j-card p-6 space-y-4 mb-5">
          <div>
            <label className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-widest text-zinc-500 mb-2">
              <GraduationCap className="w-3.5 h-3.5 text-emerald-400"/> Current CGPA
            </label>
            <input type="number" value={cgpa} onChange={e=>setCgpa(e.target.value)}
              placeholder="e.g., 8.5" step="0.01" min="0" max="10" className="s2j-input"/>
          </div>
          <div>
            <label className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-widest text-zinc-500 mb-2">
              <Code2 className="w-3.5 h-3.5 text-emerald-400"/> Technical Skills
            </label>
            <input type="text" value={skills} onChange={e=>setSkills(e.target.value)}
              placeholder="e.g., Java, Python, DSA, React, SQL" className="s2j-input"/>
          </div>

          {error && <p className="text-[13px] text-red-400 text-center bg-red-500/[0.08] border border-red-500/20 px-4 py-2.5 rounded-xl">{error}</p>}

          <button onClick={check} disabled={loading} className="btn-primary w-full">
            {loading ? <><Loader2 className="w-4 h-4 animate-spin"/>Analyzing…</> : <>Analyze Profile <ArrowRight className="w-4 h-4"/></>}
          </button>
        </div>

        {result && th && (
          <div className="s2j-result-enter rounded-2xl border p-6 space-y-5" style={{borderColor:th.border,background:th.bg}}>
            {/* Tier header */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl flex items-center justify-center" style={{background:"rgba(255,255,255,0.05)",border:"1px solid rgba(255,255,255,0.08)"}}>
                  <th.Icon className="w-5 h-5" style={{color:th.text}}/>
                </div>
                <div>
                  <p className="text-[17px] font-bold text-white leading-tight">{result.tier}</p>
                  <p className="text-[12px]" style={{color:th.text}}>Company Tier</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-[22px] sm:text-[28px] font-bold" style={{color:th.text}}>{result.cgpa.toFixed(1)}</p>
                <p className="text-[11px] text-zinc-500">CGPA</p>
              </div>
            </div>

            <p className="text-[14px] text-zinc-300 leading-relaxed border-t border-white/[0.07] pt-4">{result.message}</p>

            {result.companies.length>0 && (
              <div>
                <p className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-wider text-zinc-500 mb-3">
                  <Building2 className="w-3.5 h-3.5"/> Eligible Companies
                </p>
                <div className="flex flex-wrap gap-2">
                  {result.companies.map(c=>(
                    <span key={c} className="px-2.5 py-1 rounded-lg text-[12px] font-medium border"
                      style={{color:th.text,background:"rgba(255,255,255,0.045)",borderColor:"rgba(255,255,255,0.08)"}}>{c}</span>
                  ))}
                </div>
              </div>
            )}

            {result.skill_gaps.length>0 && (
              <div className="border-t border-white/[0.07] pt-4">
                <p className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-wider text-zinc-500 mb-3">
                  <Target className="w-3.5 h-3.5"/> Gaps to Address
                </p>
                <ul className="space-y-2">
                  {result.skill_gaps.map(g=>(
                    <li key={g} className="flex items-start gap-2 text-[13px] text-zinc-400">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-400 shrink-0 mt-1.5"/>
                      {g}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
        <p className="text-center text-[11px] text-zinc-700 mt-8">Powered by ML eligibility model · Student2Job</p>
      </main>
    </div>
    </PageShell>
  );
}
