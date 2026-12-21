"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ScanLine, Mic2, Sparkles, CheckCircle2, Network, BrainCircuit,
  ArrowRight, TrendingUp, Award, BookOpen, Clock,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import { useAuth } from "@/lib/auth-context";
import PageShell from "@/components/PageShell";

const cards = [
  { icon: ScanLine,     href: "/resume",      title: "Resume Scan",        desc: "AI extracts skills and classifies roles via zero-shot classification.", btn: "Begin Analysis",   tag: "AI Model" },
  { icon: Mic2,         href: "/mock",         title: "Mock Interview",     desc: "RoBERTa sentiment scores your clarity and confidence.",                 btn: "Enter Room",       tag: "Live" },
  { icon: Sparkles,     href: "/suggestion",   title: "Career Oracle",      desc: "Semantic matching maps your profile to its strongest career path.",     btn: "Generate Path",    tag: "ML Model" },
  { icon: CheckCircle2, href: "/eligibility",  title: "Eligibility",        desc: "Instant CGPA + skills analysis against top-tier company criteria.",     btn: "Verify Status",    tag: "Instant" },
  { icon: Network,      href: "/alumni",       title: "Alumni Network",     desc: "Find placed seniors at target companies for referrals and mentorship.", btn: "Connect",          tag: "Network" },
  { icon: BrainCircuit, href: "/career-fit",   title: "Psychometric Fit",   desc: "DeBERTa NLI maps your personality traits to the right corporate culture.", btn: "Start",         tag: "Psychology" },
];

const stats = [
  { icon: TrendingUp, label: "Profile Score",  value: "—"  },
  { icon: Award,      label: "Top Role Match", value: "—"  },
  { icon: BookOpen,   label: "Tools Used",     value: "6"  },
  { icon: Clock,      label: "Interview Prep", value: "Go" },
];

export default function DashboardPage() {
  const { profile } = useAuth();
  const [dept, setDept] = useState("Computer Science");

  useEffect(() => {
    const s = localStorage.getItem("selectedDepartment");
    if (s) setDept(s);
    if (profile?.department) setDept(profile.department);
  }, [profile]);

  return (
    <PageShell>
    <div className="page-root">
      <div className="page-grid" />
      <div className="hidden sm:block fixed top-0 left-1/2 -translate-x-1/2 w-[700px] h-[350px]
                      bg-indigo-900/[0.07] rounded-full blur-[120px] pointer-events-none z-0" />
      <Navbar />

      <main className="z10 pt-28 pb-20 px-4 sm:px-6 max-w-screen-xl mx-auto">

        {/* ── Header ───────────────────────────────────────── */}
        <div className="mb-10">
          <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-white/30 mb-2">
            {dept} · AI Placement Portal
          </p>
          <h1
            className="font-extrabold text-white leading-tight mb-2"
            style={{ fontFamily: "var(--font-display)", fontSize: "clamp(1.8rem,3.5vw,2.6rem)", letterSpacing: "-0.035em" }}
          >
            Welcome back,{" "}
            <span className="grad">{profile?.name?.split(" ")[0] || "Student"}</span>
          </h1>
          <p className="text-[14px]" style={{ color: "var(--text-secondary)" }}>
            Your AI placement tools are ready.
          </p>
        </div>

        {/* ── Stats ────────────────────────────────────────── */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-8 s2j-stagger">
          {stats.map(({ icon: Icon, label, value }) => (
            <div key={label} className="s2j-card s2j-card-enter p-3 sm:p-4 flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)" }}>
                <Icon className="w-4 h-4" style={{ color: "var(--text-secondary)" }} />
              </div>
              <div>
                <p className="text-[18px] font-bold text-white leading-none">{value}</p>
                <p className="text-[11px] mt-0.5" style={{ color: "var(--text-muted)" }}>{label}</p>
              </div>
            </div>
          ))}
        </div>

        {/* ── Tools heading ─────────────────────────────────── */}
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between mb-5">
          <div>
            <h2 className="text-[18px] font-bold text-white">AI Tools</h2>
            <p className="text-[12px] text-zinc-500 mt-0.5">Powered by dedicated ML models</p>
          </div>
          <Link href="/department"
            className="flex items-center gap-1 text-[12px] hover:text-white/70 self-start"
            style={{ color: "var(--text-muted)", transition: "color 140ms ease" }}>
            Change Department <ArrowRight className="w-3 h-3" />
          </Link>
        </div>

        {/* ── Feature cards ─────────────────────────────────── */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 s2j-stagger">
          {cards.map(({ icon: Icon, href, title, desc, btn, tag }) => (
            <Link key={href} href={href} className="s2j-card s2j-card-enter group flex flex-col no-underline overflow-hidden" style={{ display: "flex", flexDirection: "column" }}>
              <div className="h-px opacity-0 group-hover:opacity-100 shrink-0"
                style={{ background: "linear-gradient(90deg,transparent,rgba(245,158,11,0.4),transparent)",
                         transition: "opacity 200ms var(--ease-out)" }} />

              <div className="card-surface flex flex-col gap-3 p-5 flex-1">
                <div className="flex items-start justify-between">
                  <div className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0"
                    style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)" }}>
                    <Icon className="w-4 h-4" style={{ color: "var(--text-secondary)" }} />
                  </div>
                  <span className="text-[10px] font-medium uppercase tracking-wider px-2 py-0.5 rounded-md"
                    style={{ color: "var(--text-muted)", background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)" }}>
                    {tag}
                  </span>
                </div>

                <div className="flex-1">
                  <h3 className="text-[14px] font-semibold text-white mb-1.5 leading-snug"
                    style={{ fontFamily: "var(--font-display)", letterSpacing: "-0.02em" }}>{title}</h3>
                  <p className="text-[12px] leading-relaxed" style={{ color: "var(--text-secondary)" }}>{desc}</p>
                </div>

                <div className="flex items-center gap-1.5 pt-3 mt-auto border-t" style={{ borderColor: "rgba(255,255,255,0.055)" }}>
                  <span className="text-[12px] font-medium group-hover:text-white/80"
                    style={{ color: "var(--text-muted)", transition: "color 140ms ease" }}>
                    {btn}
                  </span>
                  <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5"
                    style={{ color: "var(--accent-hi)", transition: "transform 150ms var(--ease-out)" }} />
                </div>
              </div>
            </Link>
          ))}
        </div>

        {/* ── Recent activity ───────────────────────────────── */}
        <div className="s2j-card mt-6 p-5">
          <h3 className="text-[14px] font-semibold text-white mb-4"
            style={{ fontFamily: "var(--font-display)", letterSpacing: "-0.02em" }}>Recent Activity</h3>
          <div className="space-y-0 divide-y" style={{ borderColor: "rgba(255,255,255,0.045)" }}>
            {[
              { text: "Resume analyzed — Score: 78/100",         time: "2h ago" },
              { text: "Mock interview completed — Clarity: Good", time: "1d ago" },
              { text: "Career suggestion generated — Role: SWE",  time: "3d ago" },
            ].map(({ text, time }) => (
              <div key={text} className="flex items-center justify-between py-3">
                <div className="flex items-center gap-3">
                  <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: "var(--accent-hi)" }} />
                  <span className="text-[13px] text-zinc-300">{text}</span>
                </div>
                <span className="text-[11px] text-zinc-600 shrink-0">{time}</span>
              </div>
            ))}
          </div>
        </div>

      </main>
    </div>
    </PageShell>
  );
}
