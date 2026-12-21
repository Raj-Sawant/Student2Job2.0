"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Users, Building2, GraduationCap, FileSearch, Sparkles,
  LogOut, LayoutGrid, Loader2, Trash2, ArrowUpRight, TrendingUp, Award, Activity, ChevronRight,
} from "lucide-react";
import AppLogo from "@/components/AppLogo";

interface Student { uid:string; name:string; email:string; department:string; createdAt:string; }

const CARDS = [
  { id:"students",  icon:Users,         color:"rgba(255,255,255,0.6)", title:"Manage Students",  desc:"View, manage and track student placement status." },
  { id:"companies", icon:Building2,     color:"rgba(255,255,255,0.6)", title:"Manage Companies", desc:"Configure eligibility criteria and job openings." },
  { id:"alumni",    icon:GraduationCap, color:"rgba(255,255,255,0.6)", title:"Manage Alumni",    desc:"View placement history and manage contacts." },
  { id:"resumes",   icon:FileSearch,    color:"rgba(255,255,255,0.6)", title:"Resume Reviews",   desc:"AI-powered resume analysis and feedback." },
  { id:"ai",        icon:Sparkles,      color:"rgba(255,255,255,0.6)", title:"AI Insights",      desc:"Predictive analytics and career path data." },
];

export default function AdminDashboardPage() {
  const router = useRouter();
  const [view,    setView]    = useState<"dashboard"|"students">("dashboard");
  const [students,setStudents]= useState<Student[]>([]);
  const [busy,    setBusy]    = useState(false);
  const [deleting,setDeleting]= useState<string|null>(null);
  const [totalStu,setTotalStu]= useState("—");

  const logout = async () => { await fetch("/api/admin/logout",{method:"POST"}); router.push("/admin/login"); };

  const fetchStudents = async () => {
    setBusy(true);
    try {
      const res = await fetch("/api/admin/students");
      if (!res.ok) { router.push("/admin/login"); return; }
      const d = await res.json();
      setStudents(d.students);
      setTotalStu(String(d.students.length));
    } catch { router.push("/admin/login"); }
    finally   { setBusy(false); }
  };

  const deleteStudent = async (uid:string) => {
    if (!confirm("Delete this student permanently?")) return;
    setDeleting(uid);
    try {
      const res = await fetch("/api/admin/students",{
        method:"DELETE", headers:{"Content-Type":"application/json"}, body:JSON.stringify({uid}),
      });
      if (res.ok) setStudents(p => p.filter(s => s.uid !== uid));
    } finally { setDeleting(null); }
  };

  useEffect(() => { if (view === "students") fetchStudents(); }, [view]);

  return (
    <div className="page-root">
      <div className="page-grid" />
      <div className="fixed top-0 left-1/2 -translate-x-1/2 w-[700px] h-[300px] bg-violet-900/[0.06] rounded-full blur-[120px] pointer-events-none z-0" />

      {/* ── Top nav ─────────────────────────────────── */}
      <header className="fixed top-0 left-0 right-0 z-50 border-b border-white/[0.06] bg-[#03030c]/85 backdrop-blur-xl">
        <div className="max-w-screen-xl mx-auto px-5 sm:px-8 flex items-center justify-between h-14">
          <button onClick={() => setView("dashboard")} className="flex items-center gap-2.5">
            <AppLogo size={28} />
            <span className="text-[15px] font-semibold text-white tracking-tight">
              Admin<span className="text-zinc-600">Panel</span>
            </span>
          </button>
          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full
                            border border-emerald-500/20 bg-emerald-500/[0.07] text-emerald-400 text-[11px] font-medium">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" /> System Operational
            </div>
            <button onClick={logout}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/[0.07]
                         bg-white/[0.03] text-[13px] text-zinc-400 hover:text-red-400 hover:bg-red-500/[0.07]"
              style={{ transition: "background 150ms var(--ease-out), color 150ms var(--ease-out)" }}>
              <LogOut className="w-3.5 h-3.5" /> Logout
            </button>
          </div>
        </div>
      </header>

      {/* ── Content ──────────────────────────────────── */}
      <main className="z10 pt-20 pb-20 px-4 sm:px-6 max-w-screen-xl mx-auto">

        {view === "dashboard" ? (
          <>
            {/* Header */}
            <div className="pt-8 mb-10">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-violet-400 mb-2">Admin Dashboard</p>
              <h1 className="text-3xl font-bold text-white tracking-tight mb-2">
                Welcome back, <span className="grad">Admin</span>
              </h1>
              <p className="text-zinc-500 text-[14px]">Manage placements, students, alumni and AI insights.</p>
            </div>

            {/* Stats row */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-10">
              {[
                { icon:Users,      label:"Total Students",   value:totalStu, color:"rgba(255,255,255,0.6)" },
                { icon:TrendingUp, label:"Placed This Year", value:"—",      color:"rgba(255,255,255,0.6)" },
                { icon:Award,      label:"Avg CGPA",         value:"—",      color:"rgba(255,255,255,0.6)" },
                { icon:Activity,   label:"Active Sessions",  value:"—",      color:"rgba(255,255,255,0.6)" },
              ].map(({ icon:Icon, label, value }) => (
                <div key={label} className="s2j-card p-4 flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                    style={{ background:"rgba(255,255,255,0.05)", border:"1px solid rgba(255,255,255,0.08)" }}>
                    <Icon className="w-4 h-4" style={{ color:"var(--text-secondary)" }} />
                  </div>
                  <div>
                    <p className="text-[18px] font-bold text-white leading-none">{value}</p>
                    <p className="text-[11px] text-zinc-500 mt-0.5">{label}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Nav cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {CARDS.map(({ id, icon:Icon, title, desc }) => (
                <button key={id}
                  onClick={() => id === "students" ? setView("students") : undefined}
                  className="s2j-card group text-left p-5 flex flex-col gap-4">
                  <div className="flex items-start justify-between">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center group-hover:scale-105"
                      style={{ background:"rgba(255,255,255,0.05)", border:"1px solid rgba(255,255,255,0.08)",
                               transition: "transform 200ms var(--ease-out)" }}>
                      <Icon className="w-5 h-5" style={{ color:"var(--text-secondary)" }} />
                    </div>
                    <ChevronRight className="w-4 h-4 text-zinc-700 group-hover:text-zinc-400 group-hover:translate-x-0.5"
                      style={{ transition: "color 160ms var(--ease-out), transform 160ms var(--ease-out)" }} />
                  </div>
                  <div>
                    <h3 className="text-[15px] font-semibold text-white mb-1">{title}</h3>
                    <p className="text-[12.5px] text-zinc-500 leading-relaxed">{desc}</p>
                  </div>
                  <div className="absolute inset-x-0 top-0 h-px opacity-0 group-hover:opacity-100"
                    style={{ background:"linear-gradient(90deg,transparent,rgba(255,255,255,0.2),transparent)",
                             transition: "opacity 220ms var(--ease-out)" }} />
                </button>
              ))}
            </div>
          </>
        ) : (
          <>
            {/* Students table view */}
            <div className="flex items-center justify-between pt-8 mb-7">
              <div>
                <button onClick={() => setView("dashboard")}
                  className="flex items-center gap-1.5 text-[13px] text-zinc-500 hover:text-white transition-colors mb-2">
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 12H5m7-7-7 7 7 7"/>
                  </svg>
                  Dashboard
                </button>
                <h2 className="text-[22px] font-bold text-white flex items-center gap-3">
                  Registered Students
                  {!busy && (
                    <span className="text-[13px] font-normal text-zinc-500 bg-white/[0.05] border border-white/[0.08] px-2 py-0.5 rounded-full">
                      {students.length}
                    </span>
                  )}
                </h2>
              </div>
              <button onClick={fetchStudents}
                className="flex items-center gap-1.5 text-[12.5px] text-zinc-400 hover:text-white
                           border border-white/[0.08] px-3 py-1.5 rounded-lg hover:bg-white/[0.05]"
                style={{ transition: "background 150ms var(--ease-out), color 150ms var(--ease-out)" }}>
                <ArrowUpRight className="w-3.5 h-3.5" /> Refresh
              </button>
            </div>

            {busy ? (
              <div className="flex items-center justify-center py-24">
                <Loader2 className="w-8 h-8 animate-spin text-violet-400" />
              </div>
            ) : students.length === 0 ? (
              <div className="text-center py-24 text-zinc-600 text-[14px]">No students registered yet.</div>
            ) : (
              <div className="s2j-card overflow-hidden">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-white/[0.06]">
                      {["Name","Email","Department","Registered",""].map(h => (
                        <th key={h} className="px-4 py-3.5 text-left text-[10px] font-semibold uppercase tracking-widest text-zinc-600">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.04]">
                    {students.map(s => (
                      <tr key={s.uid} className="hover:bg-white/[0.02] transition-colors group">
                        <td className="px-4 py-3.5">
                          <div className="flex items-center gap-2.5">
                            <div className="w-7 h-7 rounded-full bg-indigo-700
                                            flex items-center justify-center text-[11px] font-bold text-white shrink-0">
                              {s.name.charAt(0).toUpperCase()}
                            </div>
                            <span className="text-[14px] font-medium text-white">{s.name}</span>
                          </div>
                        </td>
                        <td className="px-4 py-3.5 text-zinc-400 text-[13px]">{s.email}</td>
                        <td className="px-4 py-3.5">
                          <span className="px-2.5 py-1 rounded-full text-[11px] font-medium
                                           bg-violet-500/[0.1] border border-violet-500/20 text-violet-300">
                            {s.department}
                          </span>
                        </td>
                        <td className="px-4 py-3.5 text-zinc-600 text-[12px]">
                          {new Date(s.createdAt).toLocaleDateString("en-GB",{day:"numeric",month:"short",year:"numeric"})}
                        </td>
                        <td className="px-4 py-3.5 text-right">
                          <button onClick={() => deleteStudent(s.uid)} disabled={deleting === s.uid}
                            className="opacity-0 group-hover:opacity-100 text-zinc-600 hover:text-red-400
                                       hover:bg-red-500/[0.08] p-1.5 rounded-lg disabled:opacity-50"
                            style={{ transition: "opacity 150ms var(--ease-out), color 150ms var(--ease-out), background 150ms var(--ease-out)" }}>
                            {deleting === s.uid
                              ? <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              : <Trash2 className="w-3.5 h-3.5" />}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}
