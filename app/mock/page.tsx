"use client";
import { useState } from "react";
import { Play, Send, Sparkles, Loader2, RefreshCw } from "lucide-react";
import Navbar from "@/components/Navbar";
import PageShell from "@/components/PageShell";

const QUESTIONS = [
  "Tell me about yourself and your key strengths.",
  "What are your strengths and weaknesses?",
  "Explain OOP concepts with a real-world example.",
  "What is the difference between AI and Machine Learning?",
  "Why should we hire you over other candidates?",
  "Describe a challenging technical project you worked on.",
  "How do you handle tight deadlines and pressure?",
  "Where do you see yourself in 5 years?",
  "Explain the difference between SQL and NoSQL databases.",
  "What is your approach to debugging a complex bug?",
];

interface Feedback {
  clarity: string; confidence: string; improvement: string;
  score: number; detailed_feedback?: string;
}

const grade = (s: number) =>
  s >= 80 ? { l: "Excellent", c: "#f59e0b" } :
  s >= 65 ? { l: "Good",      c: "rgba(255,255,255,0.7)" } :
  s >= 45 ? { l: "Average",   c: "rgba(255,255,255,0.5)" } :
            { l: "Needs Work",c: "rgba(255,100,100,0.8)" };

export default function MockPage() {
  const [question, setQuestion] = useState("");
  const [answer,   setAnswer]   = useState("");
  const [loading,  setLoading]  = useState(false);
  const [result,   setResult]   = useState<Feedback | null>(null);
  const [error,    setError]    = useState("");
  const [started,  setStarted]  = useState(false);

  const start = () => {
    setQuestion(QUESTIONS[Math.floor(Math.random() * QUESTIONS.length)]);
    setAnswer(""); setResult(null); setError(""); setStarted(true);
  };

  const submit = async () => {
    if (!answer.trim()) { setError("Type your answer first."); return; }
    setLoading(true); setError(""); setResult(null);
    try {
      const res = await fetch("/api/mock-interview", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question, answer }),
      });
      const d = await res.json();
      if (!res.ok) { setError(d.error ?? "Analysis failed."); return; }
      setResult(d);
    } catch { setError("Network error — ensure the ML backend is running."); }
    finally   { setLoading(false); }
  };

  const g = result ? grade(result.score) : null;

  return (
    <PageShell>
    <div className="page-root">
      <div className="page-grid" />
      <div className="fixed top-0 left-1/2 -translate-x-1/2 w-[600px] h-[280px] bg-pink-900/[0.05] rounded-full blur-[100px] pointer-events-none z-0" />
      <Navbar />

      <main className="z10 pt-28 pb-20 px-4 sm:px-6 max-w-2xl mx-auto">
        {/* Page header */}
        <div className="mb-10">
          <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-white/30 mb-2">
            RoBERTa Sentiment · Keyword Analysis
          </p>
          <h1 className="text-3xl md:text-4xl font-bold text-white tracking-tight mb-2" style={{ fontFamily: "var(--font-display)", letterSpacing: "-0.03em" }}>AI Mock Interview</h1>
          <p className="text-[14px] leading-relaxed" style={{ color: "var(--text-secondary)" }}>
            Answer real interview questions and get instant feedback on clarity, confidence, and delivery.
          </p>
        </div>

        {/* Question card */}
        <div className="s2j-card p-6 mb-4">
          <p className="text-[11px] font-semibold uppercase tracking-widest text-zinc-600 mb-3">Current Question</p>
          <div className="min-h-[72px] flex items-center p-4 rounded-xl border border-white/[0.07] bg-white/[0.02]">
            <p className="text-[16px] font-medium text-zinc-100 leading-snug text-center w-full">
              {started ? question : "Press Start Interview to begin 🚀"}
            </p>
          </div>
        </div>

        {/* Answer card */}
        <div className="s2j-card p-6 mb-4">
          <p className="text-[11px] font-semibold uppercase tracking-widest text-zinc-600 mb-3">Your Answer</p>
          <textarea
            value={answer}
            onChange={e => setAnswer(e.target.value)}
            disabled={!started}
            rows={5}
            placeholder={started ? "Type your answer here… use examples and structure your thoughts." : "Start interview to unlock."}
            className="w-full bg-transparent text-[14px] text-zinc-200 placeholder-zinc-600 focus:outline-none resize-none leading-relaxed disabled:opacity-40"
          />

          {error && <p className="mt-3 text-[13px] text-red-400 text-center">{error}</p>}

          <div className="flex flex-col xs:flex-row gap-2 sm:gap-3 mt-4 pt-4 border-t border-white/[0.07]">
            <button onClick={start}
              className="flex-1 flex items-center justify-center gap-2 py-3 min-h-[44px] rounded-xl
                         bg-white text-black text-[14px] font-semibold hover:bg-zinc-100"
              style={{ transition: "background 160ms var(--ease-out), transform 120ms var(--ease-out)" }}
              onMouseEnter={e => { if (window.matchMedia("(hover:hover)").matches) (e.currentTarget as HTMLElement).style.transform = ""; }}
            >
              {started ? <><RefreshCw className="w-4 h-4" /> New Question</> : <><Play className="w-4 h-4" /> Start Interview</>}
            </button>
            <button onClick={submit} disabled={loading || !started}
              className="flex-1 flex items-center justify-center gap-2 py-3 min-h-[44px] rounded-xl
                         border border-pink-500/30 bg-pink-500/[0.09] text-pink-300 text-[14px] font-medium
                         hover:bg-pink-500/[0.16] disabled:opacity-40"
              style={{ transition: "background 160ms var(--ease-out), transform 120ms var(--ease-out)" }}>
              {loading ? <><Loader2 className="w-4 h-4 animate-spin" /> Analyzing…</> : <><Send className="w-4 h-4" /> Submit</>}
            </button>
          </div>
        </div>

        {/* Feedback card */}
        {result && g && (
          <div className="s2j-card s2j-result-enter p-6 border-pink-500/20" style={{ borderColor: "rgba(244,114,182,0.2)" }}>
            {/* Score row */}
            <div className="flex items-center justify-between mb-4 pb-4 border-b border-white/[0.07]">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-pink-400" />
                <span className="text-[15px] font-semibold text-white">AI Feedback</span>
              </div>
              <div className="text-right">
                <span className="text-[24px] font-bold" style={{ color: g.c }}>{result.score}</span>
                <span className="text-[13px] text-zinc-600">/100</span>
                <p className="text-[11px] font-semibold" style={{ color: g.c }}>{g.l}</p>
              </div>
            </div>

            {/* Score bar */}
            <div className="h-1.5 rounded-full bg-white/[0.06] mb-5">
              <div className="h-1.5 rounded-full s2j-score-bar-fill"
                style={{ width: `${result.score}%`, background: `linear-gradient(90deg,${g.c}60,${g.c})` }} />
            </div>

            <div className="grid grid-cols-2 gap-3 mb-4">
              {[
                { label: "Clarity",    value: result.clarity,    color: "var(--text-secondary)" },
                { label: "Confidence", value: result.confidence, color: "var(--text-secondary)" },
              ].map(({ label, value, color }) => (
                <div key={label} className="rounded-xl bg-white/[0.03] border border-white/[0.07] p-3.5">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-zinc-600 mb-1">{label}</p>
                  <p className="text-[14px] font-semibold" style={{ color }}>{value}</p>
                </div>
              ))}
            </div>

            <div className="rounded-xl bg-emerald-500/[0.06] border border-emerald-500/[0.15] p-4 mb-3">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-emerald-400 mb-1.5">How to Improve</p>
              <p className="text-[13px] text-zinc-300 leading-relaxed">{result.improvement}</p>
            </div>

            {result.detailed_feedback && (
              <div className="rounded-xl bg-white/[0.02] border border-white/[0.07] p-4">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-zinc-600 mb-1.5">Detailed Feedback</p>
                <p className="text-[13px] text-zinc-400 leading-relaxed">{result.detailed_feedback}</p>
              </div>
            )}
          </div>
        )}
        <p className="text-center text-[11px] text-zinc-700 mt-8">Powered by RoBERTa sentiment model · Student2Job</p>
      </main>
    </div>
    </PageShell>
  );
}
